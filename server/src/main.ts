import "reflect-metadata";
import { NestFactory } from "@nestjs/core";
import {
  Module,
  Controller,
  Get,
  Post,
  Patch,
  Req,
  Res,
  Param,
  Body,
  HttpException,
  ServiceUnavailableException,
  UnauthorizedException,
  ForbiddenException,
  BadRequestException,
  ConflictException,
} from "@nestjs/common";
import { MongoClient, Db } from "mongodb";
import { randomBytes, createHash, randomUUID } from "node:crypto";
import type { Request, Response } from "express";
import { z } from "zod";
import { resolveRole, allowedTransition, futureDate } from "./policy.js";
const env = process.env,
  production = env.NODE_ENV === "production",
  origin = env.CLIENT_ORIGIN || "http://localhost:3000";
let connection: Promise<Db> | undefined;
function db() {
  if (!env.MONGODB_URI)
    throw new ServiceUnavailableException("MongoDB belum dikonfigurasi");
  return (connection ??= new MongoClient(env.MONGODB_URI)
    .connect()
    .then(async (c) => {
      const d = c.db(env.MONGODB_DB || "smmc_course");
      await Promise.all([
        d
          .collection("sessions")
          .createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 }),
        d
          .collection("oauth")
          .createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 }),
        d
          .collection("limits")
          .createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 }),
        d
          .collection("appointments")
          .createIndex(
            { mentor: 1, date: 1, time: 1 },
            { unique: true, partialFilterExpression: { active: true } },
          ),
      ]);
      return d;
    })
    .catch((e) => {
      connection = undefined;
      throw e;
    }));
}
function required(...keys: string[]) {
  if (keys.some((k) => !env[k]))
    throw new ServiceUnavailableException(
      "Integrasi belum dikonfigurasi. Hubungi pengelola.",
    );
}
const hash = (s: string) => createHash("sha256").update(s).digest("hex");
const token = () => randomBytes(32).toString("base64url");
const cookie = (r: Request, k: string) =>
  (r.headers.cookie || "")
    .split(";")
    .map((v) => v.trim())
    .find((v) => v.startsWith(k + "="))
    ?.slice(k.length + 1) || "";
function setCookie(r: Response, k: string, v: string, maxAge: number) {
  r.cookie(k, v, {
    httpOnly: true,
    secure: production,
    sameSite: "lax",
    path: "/api",
    maxAge,
  });
}
async function discord(path: string, init: RequestInit = {}) {
  const r = await fetch("https://discord.com/api/v10" + path, {
    ...init,
    signal: AbortSignal.timeout(10000),
  });
  if (!r.ok) {
    if (r.status === 404) return null;
    throw new ServiceUnavailableException(
      "Discord sementara tidak tersedia. Coba lagi.",
    );
  }
  return r.json();
}
type Session = {
  key: string;
  userId: string;
  name: string;
  expiresAt: Date;
};
async function identity(req: Request) {
  const key = cookie(req, "smmc_session");
  if (!key) throw new UnauthorizedException();
  const session = await (
    await db()
  )
    .collection<Session>("sessions")
    .findOne({ key: hash(key), expiresAt: { $gt: new Date() } });
  if (!session) throw new UnauthorizedException();
  return session;
}
async function member(req: Request) {
  const s = await identity(req);
  required(
    "DISCORD_BOT_TOKEN",
    "DISCORD_DIREKSI_ROLE_ID",
    "DISCORD_STAFF_ROLE_ID",
  );
  const m = await discord(
    `/guilds/${env.DISCORD_GUILD_ID}/members/${s.userId}`,
    { headers: { Authorization: `Bot ${env.DISCORD_BOT_TOKEN}` } },
  );
  const role = m
    ? resolveRole(
        m.roles,
        env.DISCORD_DIREKSI_ROLE_ID!,
        env.DISCORD_STAFF_ROLE_ID!,
        env.DISCORD_FTO_ROLE_ID || "",
      )
    : "viewer";
  return { ...s, role, name: m?.nick || s.name };
}
type Actor = {
  userId: string;
  name: string;
  role: string;
  guest: boolean;
  // Semua identitas pemilik data: akun Discord dan/atau cookie tamu browser ini.
  ids: string[];
};
const guestId = (key: string) => "guest:" + hash(key);
// Portal terbuka untuk umum; pengunjung tanpa login dikenali lewat cookie tamu.
async function actor(req: Request): Promise<Actor> {
  const key = cookie(req, "smmc_guest");
  const ids = key ? [guestId(key)] : [];
  try {
    const m = await member(req);
    return {
      userId: m.userId,
      name: m.name,
      role: m.role,
      guest: false,
      ids: [m.userId, ...ids],
    };
  } catch (e) {
    if (!(e instanceof UnauthorizedException)) throw e;
  }
  return {
    userId: ids[0] || "",
    name: "Tamu",
    role: "guest",
    guest: true,
    ids,
  };
}
// Dipakai pada mutasi: menerbitkan cookie tamu bila pengunjung belum punya identitas.
async function writer(req: Request, res: Response): Promise<Actor> {
  const a = await actor(req);
  if (a.userId) return a;
  const key = token();
  setCookie(res, "smmc_guest", key, 365 * 86400000);
  return { ...a, userId: guestId(key), ids: [guestId(key)] };
}
async function diklat(req: Request) {
  const a = await actor(req);
  if (a.guest)
    throw new UnauthorizedException("Masuk sebagai Diklat untuk melanjutkan.");
  if (a.role !== "staff")
    throw new ForbiddenException("Hanya Diklat yang dapat melakukan ini.");
  return a;
}
async function rate(key: string, seconds: number) {
  const d = await db();
  const now = new Date();
  await d
    .collection("limits")
    .deleteOne({ _id: key as any, expiresAt: { $lte: now } });
  try {
    await d.collection("limits").insertOne({
      _id: key as any,
      expiresAt: new Date(Date.now() + seconds * 1000),
    });
  } catch (e: any) {
    if (e.code === 11000)
      throw new HttpException("Tunggu sebelum mengirim kembali.", 429);
    throw e;
  }
}
const appointment = z
  .object({
    title: z.string().trim().min(3).max(120),
    type: z.enum([
      "Pembelajaran",
      "Ujian kenaikan jabatan",
      "Konsultasi materi",
    ]),
    mentor: z.enum(["Tim FTO", "Tim Diklat", "Direksi"]),
    date: z.string(),
    time: z.string(),
    name: z.string().trim().min(2).max(80).optional(),
  })
  .strict();
const material = z
  .object({
    courseId: z.enum(["trainee", "student", "gp", "specialist"]),
    title: z.string().trim().min(3).max(120),
    content: z.string().trim().min(10).max(20000),
    link: z
      .url({ protocol: /^https?$/ })
      .max(500)
      .optional(),
  })
  .strict();
function loginFailed(res: Response, e: unknown) {
  const message =
    e instanceof HttpException
      ? e.message
      : "Login Discord gagal. Coba lagi beberapa saat lagi.";
  if (!(e instanceof HttpException)) console.error(e);
  setCookie(res, "smmc_oauth", "", 0);
  res.redirect(
    origin + "/?" + new URLSearchParams({ login_error: message }).toString(),
  );
}
function validate<T>(schema: z.ZodType<T>, body: unknown) {
  const result = schema.safeParse(body);
  if (!result.success) throw new BadRequestException("Data tidak valid");
  return result.data;
}
@Controller("api")
class ApiController {
  @Get("health") health() {
    return {
      status: "ok",
      databaseConfigured: !!env.MONGODB_URI,
      discordConfigured: !!env.DISCORD_CLIENT_ID,
    };
  }
  @Get("auth/discord") async login(@Res() res: Response) {
    try {
      await this.startLogin(res);
    } catch (e) {
      loginFailed(res, e);
    }
  }
  private async startLogin(res: Response) {
    required(
      "DISCORD_CLIENT_ID",
      "DISCORD_CLIENT_SECRET",
      "DISCORD_DIREKSI_ROLE_ID",
      "DISCORD_STAFF_ROLE_ID",
      "DISCORD_BOT_TOKEN",
      "DISCORD_REDIRECT_URI",
      "DISCORD_GUILD_ID",
    );
    const state = token();
    await (await db()).collection("oauth").insertOne({
      key: hash(state),
      expiresAt: new Date(Date.now() + 600000),
    });
    setCookie(res, "smmc_oauth", state, 600000);
    const q = new URLSearchParams({
      client_id: env.DISCORD_CLIENT_ID!,
      redirect_uri: env.DISCORD_REDIRECT_URI!,
      response_type: "code",
      scope: "identify guilds.members.read",
      state,
    });
    res.redirect("https://discord.com/oauth2/authorize?" + q);
  }
  @Get("auth/callback") async callback(
    @Req() req: Request,
    @Res() res: Response,
  ) {
    try {
      await this.finishLogin(req, res);
    } catch (e) {
      loginFailed(res, e);
    }
  }
  private async finishLogin(req: Request, res: Response) {
    if (req.query.error)
      throw new UnauthorizedException("Login Discord dibatalkan");
    const state = String(req.query.state || ""),
      code = String(req.query.code || "");
    if (!state || !code || state !== cookie(req, "smmc_oauth"))
      throw new UnauthorizedException("OAuth state tidak valid");
    const d = await db();
    const found = await d
      .collection("oauth")
      .findOneAndDelete({ key: hash(state), expiresAt: { $gt: new Date() } });
    if (!found) throw new UnauthorizedException("OAuth kedaluwarsa");
    setCookie(res, "smmc_oauth", "", 0);
    const r = await fetch("https://discord.com/api/oauth2/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        client_id: env.DISCORD_CLIENT_ID!,
        client_secret: env.DISCORD_CLIENT_SECRET!,
        grant_type: "authorization_code",
        code,
        redirect_uri: env.DISCORD_REDIRECT_URI!,
      }),
      signal: AbortSignal.timeout(10000),
    });
    if (!r.ok) throw new UnauthorizedException("Discord login gagal");
    const t = (await r.json()) as { access_token: string };
    const u = await discord("/users/@me", {
      headers: { Authorization: `Bearer ${t.access_token}` },
    });
    if (!u?.id) throw new UnauthorizedException();
    const old = cookie(req, "smmc_session");
    if (old) await d.collection("sessions").deleteOne({ key: hash(old) });
    const key = token();
    await d.collection<Session>("sessions").insertOne({
      key: hash(key),
      userId: u.id,
      name: u.global_name || u.username,
      expiresAt: new Date(Date.now() + 8 * 3600000),
    });
    setCookie(res, "smmc_session", key, 8 * 3600000);
    res.redirect(origin);
  }
  @Get("me") async me(@Req() req: Request) {
    const s = await member(req);
    return { id: s.userId, name: s.name, role: s.role };
  }
  @Post("logout") async logout(@Req() req: Request, @Res() res: Response) {
    await (
      await db()
    )
      .collection("sessions")
      .deleteOne({ key: hash(cookie(req, "smmc_session")) });
    setCookie(res, "smmc_session", "", 0);
    res.json({ ok: true });
  }
  @Get("appointments") async list(@Req() req: Request) {
    const s = await actor(req);
    return (await db())
      .collection("appointments")
      .find(s.role === "staff" ? {} : { userId: { $in: s.ids } }, {
        projection: { _id: 0 },
      })
      .sort({ date: 1, time: 1 })
      .limit(500)
      .toArray();
  }
  @Post("appointments") async create(
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
    @Body() body: unknown,
  ) {
    const { name, ...data } = validate(appointment, body);
    if (!futureDate(data.date, data.time))
      throw new BadRequestException(
        "Pilih jam bulat pada tanggal mendatang, maksimal satu tahun.",
      );
    const s = await writer(req, res);
    if (s.guest && !name)
      throw new BadRequestException("Isi nama agar mentor dapat mengenalimu.");
    await rate("appointment:" + s.userId, 10);
    const a = {
      ...data,
      id: randomUUID(),
      userId: s.userId,
      name: s.guest ? `${name} (tamu)` : s.name,
      status: "Menunggu",
      active: true,
      createdAt: new Date(),
    };
    try {
      await (await db()).collection("appointments").insertOne(a);
    } catch (e: any) {
      if (e.code === 11000)
        throw new ConflictException(
          "Slot mentor sudah dipesan. Pilih waktu lain.",
        );
      throw e;
    }
    return a;
  }
  @Patch("appointments/:id") async update(
    @Req() req: Request,
    @Param("id") id: string,
    @Body() body: unknown,
  ) {
    const s = await actor(req);
    const { status } = validate(
      z
        .object({ status: z.enum(["Disetujui", "Ditolak", "Dibatalkan"]) })
        .strict(),
      body,
    );
    const d = await db();
    const a = await d.collection("appointments").findOne({ id });
    if (!a || !allowedTransition(s.role, s.ids.includes(a.userId), status))
      throw new ForbiddenException();
    if (a.status !== "Menunggu")
      throw new ConflictException("Appointment sudah diproses");
    const changed = await d.collection("appointments").updateOne(
      { id, status: "Menunggu" },
      {
        $set: {
          status,
          active: status === "Disetujui",
          updatedAt: new Date(),
          reviewedBy: s.userId,
        },
      },
    );
    if (!changed.modifiedCount)
      throw new ConflictException("Appointment telah diperbarui");
    return { ok: true };
  }
  @Get("events") async events(@Req() req: Request) {
    const s = await actor(req);
    return (await db())
      .collection("events")
      .find(
        {
          date: {
            $gte: new Date(Date.now() - 32 * 86400000)
              .toISOString()
              .slice(0, 10),
          },
        },
        { projection: { _id: 0, createdBy: 0 } },
      )
      .sort({ date: 1 })
      .limit(200)
      .toArray()
      .then((items) =>
        items.map((e) => {
          const { attendees, ...event } = e;
          const list: string[] = attendees || [];
          return {
            ...event,
            registeredCount: list.length,
            registered: s.ids.some((id) => list.includes(id)),
          };
        }),
      );
  }
  @Post("events") async createEvent(
    @Req() req: Request,
    @Body() body: unknown,
  ) {
    const s = await diklat(req);
    const v = validate(
      z
        .object({
          title: z.string().trim().min(3).max(120),
          type: z.enum([
            "Pelatihan",
            "Pendaftaran calon baru",
            "Ujian bersama",
          ]),
          date: z.string(),
          time: z.string(),
          capacity: z.number().int().min(1).max(200),
        })
        .strict(),
      body,
    );
    if (!futureDate(v.date, v.time))
      throw new BadRequestException("Pilih jam bulat pada tanggal mendatang.");
    const event = {
      ...v,
      id: randomUUID(),
      attendees: [],
      createdBy: s.userId,
    };
    await (await db()).collection("events").insertOne(event);
    return event;
  }
  @Post("events/:id/join") async joinEvent(
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
    @Param("id") id: string,
  ) {
    const s = await writer(req, res);
    const d = await db();
    const event = await d.collection("events").findOne({ id });
    if (!event) throw new BadRequestException("Agenda tidak ditemukan");
    if (!futureDate(event.date, event.time))
      throw new ConflictException("Pendaftaran sudah ditutup");
    const updated = await d.collection("events").updateOne(
      {
        id,
        attendees: { $nin: s.ids },
        $expr: { $lt: [{ $size: "$attendees" }, "$capacity"] },
      },
      { $addToSet: { attendees: s.userId } },
    );
    if (!updated.modifiedCount)
      throw new ConflictException("Sudah terdaftar atau kapasitas penuh");
    return { ok: true };
  }
  @Get("materials") async materials() {
    return (await db())
      .collection("materials")
      .find({}, { projection: { _id: 0, createdBy: 0 } })
      .sort({ createdAt: 1 })
      .limit(500)
      .toArray();
  }
  @Post("materials") async createMaterial(
    @Req() req: Request,
    @Body() body: unknown,
  ) {
    const s = await diklat(req);
    const item = {
      ...validate(material, body),
      id: randomUUID(),
      createdAt: new Date(),
    };
    await (
      await db()
    )
      .collection("materials")
      .insertOne({ ...item, createdBy: s.userId });
    return item;
  }
  @Post("contact") async contact(
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
    @Body() body: unknown,
  ) {
    required(
      "DISCORD_BOT_TOKEN",
      "DISCORD_CHAT_OOC_CHANNEL_ID",
      "DISCORD_DIREKSI_ROLE_ID",
    );
    const v = validate(
      z
        .object({
          name: z.string().trim().min(2).max(80),
          role: z.enum(["Staff Management", "Direksi"]),
        })
        .strict(),
      body,
    );
    const s = await writer(req, res);
    // Batas global: cookie tamu mudah dihapus, sedangkan pesan ini me-mention Direksi.
    await rate("contact:global", 30);
    await rate("contact:" + s.userId, 300);
    const channel = await discord(
      "/channels/" + env.DISCORD_CHAT_OOC_CHANNEL_ID,
      { headers: { Authorization: `Bot ${env.DISCORD_BOT_TOKEN}` } },
    );
    if (channel?.guild_id !== env.DISCORD_GUILD_ID)
      throw new ServiceUnavailableException(
        "Channel bukan bagian dari server SMMC",
      );
    await discord(`/channels/${env.DISCORD_CHAT_OOC_CHANNEL_ID}/messages`, {
      method: "POST",
      headers: {
        Authorization: `Bot ${env.DISCORD_BOT_TOKEN}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        content: `<@&${env.DISCORD_DIREKSI_ROLE_ID}> Permohonan akses SMMC Course\nNama: ${v.name.replace(/[\r\n`]/g, " ")}\nRole: ${v.role}\nDiscord ID: ${s.guest ? "tamu, belum login" : s.userId}`,
        allowed_mentions: { parse: [], roles: [env.DISCORD_DIREKSI_ROLE_ID] },
      }),
    });
    return { ok: true };
  }
}
@Module({ controllers: [ApiController] })
class AppModule {}
async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.use((req: Request, res: Response, next: () => void) => {
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Cache-Control", "no-store");
    if (
      !["GET", "HEAD", "OPTIONS"].includes(req.method) &&
      req.headers.origin !== origin
    )
      return res.status(403).json({ message: "Origin tidak diizinkan" });
    next();
  });
  await app.listen(Number(env.PORT || 4000), "0.0.0.0");
}
bootstrap();
