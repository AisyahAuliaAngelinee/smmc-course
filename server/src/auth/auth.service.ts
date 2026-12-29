import {
  ForbiddenException,
  Inject,
  Injectable,
  UnauthorizedException,
} from "@nestjs/common";
import type { Request, Response } from "express";
import {
  cookie,
  hash,
  seal,
  setCookie,
  token,
  unseal,
} from "../common/http.js";
import { env, required } from "../config.js";
import { DatabaseService } from "../database/database.service.js";
import { resolveTitle } from "../policy.js";
import { DiscordService } from "./discord.service.js";
import { OAuthStateModel, SessionModel } from "./session.model.js";
export type Actor = {
  userId: string;
  name: string;
  role: string;
  // Role Discord yang ditampilkan, misalnya "Direksi".
  title: string;
  avatar: string;
  guest: boolean;
  // Semua identitas pemilik data: akun Discord dan/atau cookie tamu browser ini.
  ids: string[];
};
export const SESSION_AGE = 8 * 3600000;
export const OAUTH_AGE = 600000;
// Role dibaca ulang dari Discord paling lama setiap 5 menit agar tidak kena rate limit.
export const ROLE_AGE = 5 * 60000;
// Menandai login yang sudah diulang, agar tidak berputar terus.
const RETRY = "retry.";
const guestId = (key: string) => "guest:" + hash(key);
@Injectable()
export class AuthService {
  constructor(
    @Inject(DatabaseService) private readonly db: DatabaseService,
    @Inject(DiscordService) private readonly discord: DiscordService,
  ) {}
  canRetry(state: string) {
    return !state.startsWith(RETRY);
  }
  async startLogin(retry = false) {
    required(
      "DISCORD_CLIENT_ID",
      "DISCORD_CLIENT_SECRET",
      "DISCORD_DIREKSI_ROLE_ID",
      "DISCORD_STAFF_ROLE_ID",
      "DISCORD_REDIRECT_URI",
      "DISCORD_GUILD_ID",
    );
    const state = (retry ? RETRY : "") + token();
    const states = await this.db.use(OAuthStateModel);
    await states.create({
      key: hash(state),
      expiresAt: new Date(Date.now() + OAUTH_AGE),
    });
    return { state, url: this.discord.authorizeUrl(state, retry) };
  }
  async consumeState(state: string) {
    const states = await this.db.use(OAuthStateModel);
    const found = await states.findOneAndDelete({
      key: hash(state),
      expiresAt: { $gt: new Date() },
    });
    if (!found) throw new UnauthorizedException("OAuth kedaluwarsa");
  }
  async createSession(code: string, oldKey: string) {
    const user = await this.discord.userFromCode(code);
    const m = await this.discord.member(user.accessToken);
    if (!m || !this.title(m.roles))
      throw new ForbiddenException(
        "Login hanya untuk role Direksi atau Staff Management di server SMMC.",
      );
    if (oldKey) await this.endSession(oldKey);
    const key = token();
    const sessions = await this.db.use(SessionModel);
    await sessions.create({
      key: hash(key),
      userId: user.id,
      name: m.name,
      avatar: m.avatar,
      roles: m.roles,
      accessToken: seal(user.accessToken, key),
      checkedAt: new Date(),
      expiresAt: new Date(Date.now() + SESSION_AGE),
    });
    return key;
  }
  async endSession(key: string) {
    const sessions = await this.db.use(SessionModel);
    await sessions.deleteOne({ key: hash(key) });
  }
  private title(roles: string[]) {
    return resolveTitle(
      roles,
      env.DISCORD_DIREKSI_ROLE_ID || "",
      env.DISCORD_STAFF_ROLE_ID || "",
    );
  }
  // Pengguna yang keluar dari server, kehilangan role, atau mencabut izin langsung keluar.
  async member(req: Request) {
    const key = cookie(req, "smmc_session");
    if (!key) throw new UnauthorizedException();
    const sessions = await this.db.use(SessionModel);
    const s = await sessions
      .findOne({ key: hash(key), expiresAt: { $gt: new Date() } })
      .lean();
    if (!s) throw new UnauthorizedException();
    required(
      "DISCORD_GUILD_ID",
      "DISCORD_DIREKSI_ROLE_ID",
      "DISCORD_STAFF_ROLE_ID",
    );
    let profile = { roles: s.roles, name: s.name, avatar: s.avatar || "" };
    if (!s.avatar || Date.now() - s.checkedAt.getTime() > ROLE_AGE) {
      const fresh = await this.discord
        .member(unseal(s.accessToken, key))
        .catch((e) => {
          if (e instanceof UnauthorizedException) return null;
          throw e;
        });
      profile = fresh ?? { ...profile, roles: [] };
      if (fresh)
        await sessions.updateOne(
          { key: s.key },
          { ...fresh, checkedAt: new Date() },
        );
    }
    const title = this.title(profile.roles);
    if (!title) {
      await this.endSession(key);
      throw new UnauthorizedException();
    }
    const { name, avatar } = profile;
    return { userId: s.userId, role: "staff", title, name, avatar };
  }
  // Portal terbuka untuk umum; pengunjung tanpa login dikenali lewat cookie tamu.
  async actor(req: Request): Promise<Actor> {
    const key = cookie(req, "smmc_guest");
    const ids = key ? [guestId(key)] : [];
    try {
      const m = await this.member(req);
      return { ...m, guest: false, ids: [m.userId, ...ids] };
    } catch (e) {
      if (!(e instanceof UnauthorizedException)) throw e;
    }
    return {
      userId: ids[0] || "",
      name: "Tamu",
      role: "guest",
      title: "",
      avatar: "",
      guest: true,
      ids,
    };
  }
  // Dipakai pada mutasi: menerbitkan cookie tamu bila pengunjung belum punya identitas.
  async writer(req: Request, res: Response): Promise<Actor> {
    const a = await this.actor(req);
    if (a.userId) return a;
    const key = token();
    setCookie(res, "smmc_guest", key, 365 * 86400000);
    return { ...a, userId: guestId(key), ids: [guestId(key)] };
  }
  async diklat(req: Request) {
    const a = await this.actor(req);
    if (a.guest)
      throw new UnauthorizedException(
        "Masuk sebagai Diklat untuk melanjutkan.",
      );
    if (a.role !== "staff")
      throw new ForbiddenException("Hanya Diklat yang dapat melakukan ini.");
    return a;
  }
}
