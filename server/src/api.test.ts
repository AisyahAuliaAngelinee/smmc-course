import "reflect-metadata";
import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import type { INestApplication } from "@nestjs/common";
import { Test } from "@nestjs/testing";
import { MongoMemoryServer } from "mongodb-memory-server-core";
import { AppModule, secure } from "./app.module.js";
import { DiscordService } from "./auth/discord.service.js";
const ORIGIN = "http://localhost:3000";
const messages: string[] = [];
const roles: Record<string, string[] | null> = {
  boss: ["d"],
  both: ["d", "s"],
  outsider: null,
  fto: ["f"],
};
const names: Record<string, string> = {};
// Discord palsu: kode OAuth menjadi ID pengguna sekaligus access token.
const discord = {
  authorizeUrl: (state: string) => "https://discord.test/?state=" + state,
  userFromCode: async (code: string) => ({
    id: code,
    accessToken: code,
  }),
  member: async (accessToken: string) => {
    const r = accessToken in roles ? roles[accessToken] : ["s"];
    return (
      r && {
        roles: r,
        name: names[accessToken] || accessToken,
        avatar: "https://cdn.test/" + accessToken,
      }
    );
  },
  channel: async () => ({ guild_id: "g" }),
  sendMessage: async (_: string, content: string) => {
    messages.push(content);
  },
};
let mongo: MongoMemoryServer, app: INestApplication, base: string;
before(async () => {
  mongo = await MongoMemoryServer.create();
  Object.assign(process.env, {
    NODE_ENV: "test",
    CLIENT_ORIGIN: ORIGIN,
    MONGODB_URI: "",
    MONGODB_DB: "smmc_test",
    DISCORD_CLIENT_ID: "x",
    DISCORD_CLIENT_SECRET: "x",
    DISCORD_REDIRECT_URI: "x",
    DISCORD_BOT_TOKEN: "x",
    DISCORD_GUILD_ID: "g",
    DISCORD_DIREKSI_ROLE_ID: "d",
    DISCORD_STAFF_ROLE_ID: "s",
    DISCORD_CHAT_OOC_CHANNEL_ID: "c",
  });
  const ref = await Test.createTestingModule({ imports: [AppModule] })
    .overrideProvider(DiscordService)
    .useValue(discord)
    .compile();
  app = ref.createNestApplication();
  secure(app);
  await app.listen(0, "127.0.0.1");
  base = await app.getUrl();
});
after(async () => {
  await app?.close();
  await mongo?.stop();
});
// Browser mini yang menyimpan cookie.
function browser() {
  const jar = new Map<string, string>();
  return async (
    method: string,
    path: string,
    body?: unknown,
    origin = ORIGIN,
    type = "application/json",
  ) => {
    const r = await fetch(base + "/api" + path, {
      method,
      redirect: "manual",
      headers: {
        origin,
        "content-type": type,
        cookie: [...jar].map(([k, v]) => `${k}=${v}`).join("; "),
      },
      body:
        body === undefined || Buffer.isBuffer(body)
          ? (body as BodyInit | undefined)
          : JSON.stringify(body),
    });
    for (const c of r.headers.getSetCookie()) {
      const [k, v] = c.split(";")[0].split("=");
      if (v) jar.set(k, v);
      else jar.delete(k);
    }
    const text = await r.text();
    let json: any = null;
    try {
      json = JSON.parse(text);
    } catch {}
    return {
      status: r.status,
      location: r.headers.get("location") || "",
      json,
    };
  };
}
async function login(user: string) {
  const b = browser();
  const { location } = await b("GET", "/auth/discord");
  const state = new URL(location).searchParams.get("state");
  const done = await b("GET", `/auth/callback?code=${user}&state=${state}`);
  assert.equal(done.location, ORIGIN + "/?login=ok");
  return b;
}
const day = (n: number) =>
  new Date(Date.now() + n * 86400000).toISOString().slice(0, 10);
const booking = (date: string) => ({
  title: "Belajar triase",
  type: "Pembelajaran",
  mentor: "Tim FTO",
  date,
  time: "19:00",
  name: "Budi",
});
test("server hidup tanpa MongoDB dan membalas 503", async () => {
  const b = browser();
  assert.equal((await b("GET", "/health")).json.databaseConfigured, false);
  assert.equal((await b("GET", "/materials")).status, 503);
  process.env.MONGODB_URI = mongo.getUri();
  assert.deepEqual((await b("GET", "/materials")).json, []);
});
test("mutasi dari origin lain ditolak", async () => {
  const r = await browser()("POST", "/appointments", {}, "https://evil.test");
  assert.equal(r.status, 403);
});
test("login, role, state sekali pakai, dan logout", async () => {
  const boss = await login("boss");
  assert.deepEqual((await boss("GET", "/me")).json, {
    id: "boss",
    name: "boss",
    role: "staff",
    title: "Direksi",
    avatar: "https://cdn.test/boss",
  });
  assert.match(
    (await boss("GET", "/auth/callback?code=boss&state=palsu")).location,
    /login_error/,
  );
  assert.equal((await boss("POST", "/logout")).status, 201);
  assert.equal((await boss("GET", "/me")).status, 401);
});
test("login yang kembali ke browser lain diulang sekali di browser itu", async () => {
  const start = async (b: ReturnType<typeof browser>) =>
    new URL((await b("GET", "/auth/discord")).location).searchParams.get(
      "state",
    );
  const phone = browser();
  const back = await phone(
    "GET",
    `/auth/callback?code=boss&state=${await start(browser())}`,
  );
  const state = new URL(back.location).searchParams.get("state");
  assert.match(back.location, /^https:\/\/discord\.test\//);
  // Kode dari browser pertama tidak membuat sesi.
  assert.equal((await phone("GET", "/me")).status, 401);
  // Pengulangan kedua ditolak agar tidak berputar.
  const other = await browser()(
    "GET",
    `/auth/callback?code=boss&state=${state}`,
  );
  assert.match(other.location, /login_error/);
  const again = await phone(
    "GET",
    `/auth/callback?code=boss&state=${await start(browser())}`,
  );
  const retry = new URL(again.location).searchParams.get("state");
  const done = await phone("GET", `/auth/callback?code=boss&state=${retry}`);
  assert.equal(done.location, ORIGIN + "/?login=ok");
  assert.equal((await phone("GET", "/me")).status, 200);
});
test("login hanya untuk Direksi atau Staff Management", async () => {
  for (const user of ["boss", "both", "staf"])
    assert.equal((await (await login(user))("GET", "/me")).status, 200);
  for (const user of ["outsider", "fto"]) {
    const b = browser();
    const { location } = await b("GET", "/auth/discord");
    const state = new URL(location).searchParams.get("state");
    const done = await b("GET", `/auth/callback?code=${user}&state=${state}`);
    assert.match(done.location, /login_error=Login\+hanya/);
    assert.equal((await b("GET", "/me")).status, 401);
  }
});
test("role dibaca ulang; token terenkripsi; role dicabut berarti keluar", async () => {
  roles.temp = ["d"];
  const b = await login("temp");
  const { default: mongoose } = await import("mongoose");
  const sessions = mongoose.connection.collection("sessions");
  const saved = await sessions.findOne({ userId: "temp" });
  assert.ok(saved && !JSON.stringify(saved.accessToken).includes("temp"));
  const expire = () =>
    sessions.updateOne(
      { userId: "temp" },
      { $set: { checkedAt: new Date(0) } },
    );
  await expire();
  assert.equal((await b("GET", "/me")).json.title, "Direksi");
  // Role dan nama per-server mengikuti perubahan di Discord.
  roles.temp = ["s"];
  names.temp = "dr. Temp";
  await expire();
  const me = (await b("GET", "/me")).json;
  assert.deepEqual([me.title, me.name], ["Staff Management", "dr. Temp"]);
  roles.temp = [];
  await expire();
  assert.equal((await b("GET", "/me")).status, 401);
  assert.equal(await sessions.countDocuments({ userId: "temp" }), 0);
});
test("appointment: kepemilikan, bentrok, dan keputusan", async () => {
  const guest = browser(),
    other = browser(),
    boss = await login("boss");
  const { name, ...anonymous } = booking(day(3));
  assert.equal((await guest("POST", "/appointments", anonymous)).status, 400);
  const made = await guest("POST", "/appointments", booking(day(3)));
  assert.equal(made.status, 201);
  assert.equal(made.json.name, "Budi (tamu)");
  const { id } = made.json;
  assert.equal(
    (await guest("POST", "/appointments", booking(day(4)))).status,
    429,
  );
  const mine = (await guest("GET", "/appointments")).json;
  assert.equal(mine.length, 1);
  assert.equal("_id" in mine[0], false);
  assert.deepEqual((await other("GET", "/appointments")).json, []);
  assert.equal((await boss("GET", "/appointments")).json.length, 1);
  const patch = (b: typeof guest, status: string) =>
    b("PATCH", "/appointments/" + id, { status });
  assert.equal((await patch(other, "Dibatalkan")).status, 403);
  assert.equal((await patch(guest, "Disetujui")).status, 403);
  assert.equal((await patch(boss, "Ditolak")).status, 200);
  assert.equal((await patch(boss, "Disetujui")).status, 409);
  // Slot yang ditolak dapat dipesan lagi.
  assert.equal(
    (await browser()("POST", "/appointments", booking(day(3)))).status,
    201,
  );
});
test("anggota mengunci slot; pesanan bersamaan hanya berhasil sekali", async () => {
  const { name, ...data } = booking(day(9));
  const members = await Promise.all(
    ["m1", "m2", "m3", "m4", "m5"].map((m) => login(m)),
  );
  const results = await Promise.all(
    members.map((m) => m("POST", "/appointments", data)),
  );
  assert.deepEqual(
    results.map((r) => r.status).sort(),
    [201, 409, 409, 409, 409],
  );
  // Slot yang sudah terkunci juga ditolak untuk tamu.
  assert.equal(
    (await browser()("POST", "/appointments", booking(day(9)))).status,
    409,
  );
});
test("tamu tidak dapat menghabiskan slot", async () => {
  const boss = await login("boss"),
    member = await login("m6");
  const { name, ...data } = booking(day(12));
  const [a, b] = await Promise.all(
    [0, 1].map(() => browser()("POST", "/appointments", booking(day(12)))),
  );
  assert.deepEqual([a.status, b.status], [201, 201]);
  // Persetujuan bersamaan untuk slot yang sama hanya berhasil sekali.
  const approved = await Promise.all(
    [a, b].map((r) =>
      boss("PATCH", "/appointments/" + r.json.id, { status: "Disetujui" }),
    ),
  );
  assert.deepEqual(approved.map((r) => r.status).sort(), [200, 409]);
  assert.equal((await member("POST", "/appointments", data)).status, 409);
  // Pengajuan tamu yang masih menunggu tidak menghalangi anggota.
  const free = { ...data, date: day(13) };
  await browser()("POST", "/appointments", { ...free, name: "Budi" });
  assert.equal((await member("POST", "/appointments", free)).status, 429);
  assert.equal(
    (await (await login("m7"))("POST", "/appointments", free)).status,
    201,
  );
});
test("pengajuan tamu dibatasi walau cookie dihapus", async () => {
  const results = await Promise.all(
    Array.from({ length: 40 }, () =>
      browser()("POST", "/appointments", booking(day(20))),
    ),
  );
  const accepted = results.filter((r) => r.status === 201).length;
  assert.ok(accepted > 0 && accepted < 30);
  assert.equal(results.filter((r) => r.status === 429).length, 40 - accepted);
  assert.equal(
    (
      await (
        await login("m8")
      )("POST", "/appointments", {
        ...booking(day(20)),
      })
    ).status,
    201,
  );
});
test("satu pengunjung maksimal tiga pengajuan menunggu", async () => {
  const guest = browser();
  const { default: mongoose } = await import("mongoose");
  const send = async (n: number) => {
    // Lewati jeda 10 detik antarpengajuan.
    await mongoose.connection
      .collection<{ _id: string }>("limits")
      .deleteMany({ _id: /^appointment:guest/ });
    return (await guest("POST", "/appointments", booking(day(n)))).status;
  };
  assert.deepEqual(
    [await send(30), await send(31), await send(32), await send(33)],
    [201, 201, 201, 429],
  );
});
test("agenda: Staff Management menerbitkan, tamu tidak, pendaftaran tidak ganda", async () => {
  const boss = await login("boss"),
    staff = await login("staf"),
    guest = browser();
  const event = {
    title: "Pelatihan BLS",
    desc: "Bawa alat tulis.",
    date: day(5),
    time: "20:00",
  };
  assert.equal((await guest("POST", "/events", event)).status, 401);
  const { json } = await staff("POST", "/events", event);
  const join = (b: typeof guest) => b("POST", `/events/${json.id}/join`);
  assert.equal((await join(guest)).status, 201);
  assert.equal((await join(guest)).status, 409);
  assert.equal((await join(browser())).status, 201);
  const [listed] = (await boss("GET", "/events")).json;
  assert.equal(listed.registeredCount, 2);
  assert.equal(listed.desc, event.desc);
  assert.equal(listed.registered, false);
  assert.equal("attendees" in listed || "createdBy" in listed, false);
});
test("agenda: menit bebas, ikon dan warna tersimpan, nilai lain ditolak", async () => {
  const staff = await login("staf");
  const event = {
    title: "Simulasi gawat darurat",
    date: day(6),
    time: "19:45",
    icon: "siren",
    color: "#c2414d",
  };
  const { status, json } = await staff("POST", "/events", event);
  assert.equal(status, 201);
  const put = (data: object) =>
    staff("PUT", "/events/" + json.id, { ...event, ...data });
  assert.equal((await put({ time: "08:05", icon: "syringe" })).status, 200);
  const saved = (await staff("GET", "/events")).json.find(
    (e: { id: string }) => e.id === json.id,
  );
  assert.deepEqual(
    [saved.time, saved.icon, saved.color],
    ["08:05", "syringe", "#c2414d"],
  );
  for (const bad of [
    { time: "19:60" },
    { icon: "tidak-ada" },
    { color: "red;position:fixed" },
  ])
    assert.equal((await put(bad)).status, 400);
  const { icon, color, ...plain } = event;
  const other = (await staff("POST", "/events", plain)).json;
  assert.deepEqual([other.icon, other.color], ["calendar", "#1f7a63"]);
});
test("materi: hanya Diklat menambah, publik membaca", async () => {
  const boss = await login("boss"),
    guest = browser();
  const item = {
    courseId: "trainee",
    title: "Dasar triase",
    content: "Isi materi triase.",
  };
  assert.equal((await guest("POST", "/materials", item)).status, 401);
  assert.equal(
    (await boss("POST", "/materials", { ...item, link: "javascript:alert(1)" }))
      .status,
    400,
  );
  assert.equal((await boss("POST", "/materials", item)).status, 201);
  for (const courseId of [
    "general",
    "sop",
    "uniforms",
    "pricing",
    "organization",
  ])
    assert.equal(
      (await boss("POST", "/materials", { ...item, courseId })).status,
      201,
    );
  const [listed] = (await guest("GET", "/materials")).json;
  assert.equal(listed.title, item.title);
  assert.equal("createdBy" in listed, false);
});
test("pengumuman: Direksi dan Staff Management menerbitkan, publik membaca terbaru dulu", async () => {
  const boss = await login("boss"),
    staff = await login("staf"),
    guest = browser();
  const item = { title: "Pelatihan triase", content: "Pelatihan malam ini." };
  assert.equal((await guest("POST", "/announcements", item)).status, 401);
  assert.equal(
    (await boss("POST", "/announcements", { ...item, title: "x" })).status,
    400,
  );
  assert.equal((await staff("POST", "/announcements", item)).status, 201);
  assert.equal(
    (await boss("POST", "/announcements", { ...item, title: "Terbaru" }))
      .status,
    201,
  );
  const { json } = await guest("GET", "/announcements");
  assert.deepEqual(
    json.map((a: { title: string }) => a.title),
    ["Terbaru", item.title],
  );
  // Isi boleh dikosongkan.
  const { id, content } = (
    await staff("POST", "/announcements", { title: "Tanpa isi" })
  ).json;
  assert.equal(content, "");
  assert.equal((await staff("DELETE", "/announcements/" + id)).status, 200);
  assert.equal("createdBy" in json[0], false);
});
test("pengelola mengubah dan menghapus materi, pengumuman, dan agenda", async () => {
  const staff = await login("staf"),
    guest = browser();
  const event = {
    title: "Simulasi UGD",
    date: day(6),
    time: "20:00",
  };
  const cases = [
    [
      "/materials",
      {
        courseId: "sop",
        title: "Materi uji",
        content: "Isi materi uji.",
        link: "https://contoh.test/a",
      },
      { courseId: "gp", title: "Materi baru", content: "Isi materi baru." },
    ],
    [
      "/announcements",
      { title: "Info uji", content: "Isi pengumuman uji." },
      { title: "Info baru", content: "Isi pengumuman baru." },
    ],
    ["/events", event, { ...event, title: "Simulasi baru" }],
  ] as const;
  for (const [path, before, after] of cases) {
    const { id } = (await staff("POST", path, before)).json;
    const url = `${path}/${id}`;
    const find = async () =>
      (await guest("GET", path)).json.find((x: { id: string }) => x.id === id);
    assert.equal((await guest("PUT", url, after)).status, 401);
    assert.equal((await guest("DELETE", url)).status, 401);
    assert.equal((await staff("PUT", url, { title: "x" })).status, 400);
    assert.equal((await staff("PUT", url, after)).status, 200);
    const saved = await find();
    assert.equal(saved.title, after.title);
    assert.equal("createdBy" in saved || "link" in saved, false);
    assert.equal((await staff("DELETE", url)).status, 200);
    assert.equal(await find(), undefined);
    assert.equal((await staff("PUT", url, after)).status, 404);
    assert.equal((await staff("DELETE", url)).status, 404);
  }
});
test("modul bawaan dapat diubah dan dihapus beserta langkahnya", async () => {
  const staff = await login("staf"),
    guest = browser();
  const url = "/materials/builtin-guide-card";
  const steps = [{ title: "Langkah", text: "Isi", image: "/assets/a.png" }];
  const data = {
    courseId: "trainee",
    title: "Kartu Kesehatan",
    content: "",
    sections: [
      { label: "Buat baru", steps },
      { label: "Update", steps },
    ],
  };
  const find = async () =>
    (await guest("GET", "/materials")).json.filter(
      (m: { id: string }) => m.id === "builtin-guide-card",
    );
  assert.equal((await guest("PUT", url, data)).status, 401);
  assert.equal((await guest("DELETE", url)).status, 401);
  const { sections, ...empty } = data;
  const bad = [{ label: "", steps: [{ ...steps[0], image: "javascript:1" }] }];
  assert.equal(
    (await staff("PUT", url, { ...data, sections: bad })).status,
    400,
  );
  assert.equal((await staff("PUT", url, data)).status, 200);
  // Terjemahan lama dibuang saat isinya diubah agar tidak berbeda.
  const { default: mongoose } = await import("mongoose");
  await mongoose.connection
    .collection("materials")
    .updateOne(
      { id: "builtin-guide-card" },
      { $set: { en: { title: "Health Card", content: "", sections: [] } } },
    );
  assert.equal((await find())[0].en.title, "Health Card");
  assert.equal((await staff("PUT", url, data)).status, 200);
  assert.equal("en" in (await find())[0], false);
  const saved = await find();
  assert.equal(saved.length, 1);
  assert.deepEqual(saved[0].sections, sections);
  assert.equal((await staff("DELETE", url)).status, 200);
  assert.deepEqual(await find(), [{ id: "builtin-guide-card", hidden: true }]);
  // Modul bawaan yang belum pernah diubah juga dapat dihapus.
  assert.equal(
    (await staff("DELETE", "/materials/builtin-guide-letter")).status,
    200,
  );
  const text = { ...empty, content: "Isi tanpa langkah." };
  assert.equal((await staff("PUT", url, text)).status, 200);
  const [restored] = await find();
  assert.equal("hidden" in restored || "sections" in restored, false);
  assert.equal((await staff("POST", "/materials", data)).status, 201);
});
test("gambar: hanya pengelola mengunggah, jenis dan ukuran diperiksa", async () => {
  const { default: mongoose } = await import("mongoose");
  const images = mongoose.connection.collection("images");
  // PNG 1x1.
  const png = Buffer.from(
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==",
    "base64",
  );
  const staff = await login("staf");
  const upload = (b: typeof staff, body: Buffer) =>
    b("POST", "/images", body, ORIGIN, "image/png");
  assert.equal((await upload(browser(), png)).status, 401);
  const svg = Buffer.from("<svg onload=alert(1)>");
  assert.equal((await upload(staff, svg)).status, 400);
  assert.equal(
    (await upload(staff, Buffer.alloc(2 * 1024 * 1024 + 1))).status,
    413,
  );
  const { status, json } = await upload(staff, png);
  assert.equal(status, 201);
  const shown = await fetch(base + json.url);
  assert.equal(shown.headers.get("content-type"), "image/png");
  assert.match(shown.headers.get("cache-control") || "", /immutable/);
  assert.deepEqual(Buffer.from(await shown.arrayBuffer()), png);
  const cover = (await upload(staff, png)).json.url;
  const material = {
    courseId: "sop",
    title: "Dengan gambar",
    content: "",
    images: [cover],
    sections: [
      { label: "", steps: [{ title: "Satu", text: "", image: json.url }] },
    ],
  };
  assert.equal((await staff("POST", "/materials", material)).status, 201);
  // Gambar lama yang tidak dipakai dibuang; yang dipakai materi dipertahankan.
  const unused = (await upload(staff, png)).json.url;
  await images.updateMany({}, { $set: { createdAt: new Date(0) } });
  await upload(staff, png);
  assert.equal((await fetch(base + json.url)).status, 200);
  assert.equal((await fetch(base + cover)).status, 200);
  assert.equal((await fetch(base + unused)).status, 404);
});
test("materi: ikon dan warna sendiri, isi panjang diterima", async () => {
  const staff = await login("staf");
  const item = { courseId: "sop", title: "Berwarna" };
  const look = { icon: "siren", color: "#c2414d" };
  for (const bad of [{ icon: "x" }, { color: "red" }, { images: ["/x"] }])
    assert.equal(
      (await staff("POST", "/materials", { ...item, ...bad })).status,
      400,
    );
  const { json } = await staff("POST", "/materials", { ...item, ...look });
  assert.deepEqual([json.icon, json.color], [look.icon, look.color]);
  const url = "/materials/" + json.id;
  const plain = (await staff("PUT", url, item)).json;
  assert.equal("icon" in plain || "color" in plain, false);
  const steps = Array.from({ length: 30 }, () => ({
    title: "Langkah",
    text: "a".repeat(2000),
  }));
  const sections = Array.from({ length: 4 }, () => ({ label: "Tab", steps }));
  assert.equal((await staff("PUT", url, { ...item, sections })).status, 200);
});
test("lampiran: pratinjau atau unduh sesuai jenis, dan nama aman", async () => {
  const { default: mongoose } = await import("mongoose");
  const staff = await login("staf");
  const upload = (b: typeof staff, name: string, body: string | Buffer) =>
    b(
      "POST",
      "/files?name=" + encodeURIComponent(name),
      Buffer.from(body),
      ORIGIN,
      "application/octet-stream",
    );
  assert.equal((await upload(browser(), "a.pdf", "%PDF-1.4")).status, 401);
  for (const name of ["a.html", "a.svg", "a.exe", "a"])
    assert.equal((await upload(staff, name, "isi")).status, 400);
  assert.equal((await upload(staff, "a.zip", "")).status, 400);
  assert.equal(
    (await upload(staff, "a.zip", Buffer.alloc(4 * 1024 * 1024 + 1))).status,
    413,
  );
  const pdf = (await upload(staff, 'SOP "baru" é.pdf', "%PDF-1.4 isi")).json;
  assert.equal(pdf.name, 'SOP "baru" é.pdf');
  assert.equal(pdf.size, 12);
  const headers = async (url: string) => (await fetch(base + url)).headers;
  const shown = await headers(pdf.url);
  assert.equal(shown.get("content-type"), "application/pdf");
  assert.equal(
    shown.get("content-disposition"),
    "inline; filename*=UTF-8''SOP%20%22baru%22%20%C3%A9.pdf",
  );
  // HTML yang menyamar tidak pernah dijalankan browser.
  const fake = (await upload(staff, "a.docx", "<script>1</script>")).json;
  assert.match(
    (await headers(fake.url)).get("content-disposition")!,
    /^attach/,
  );
  const text = (await upload(staff, "a.txt", "<script>1</script>")).json;
  assert.match((await headers(text.url)).get("content-type")!, /^text\/plain/);
  const material = { courseId: "sop", title: "Berlampiran", content: "" };
  // Isi materi boleh kosong walaupun tanpa langkah dan lampiran.
  assert.equal((await staff("POST", "/materials", material)).status, 201);
  const made = await staff("POST", "/materials", { ...material, files: [pdf] });
  assert.equal(made.status, 201);
  const url = "/materials/" + made.json.id;
  const evil = [{ ...pdf, url: "https://evil.test/x" }];
  assert.equal(
    (await staff("PUT", url, { ...material, files: evil })).status,
    400,
  );
  // Lampiran yang dipakai dipertahankan, sisanya dibuang.
  await mongoose.connection
    .collection("images")
    .updateMany({}, { $set: { createdAt: new Date(0) } });
  await upload(staff, "b.txt", "isi");
  assert.equal((await fetch(base + pdf.url)).status, 200);
  assert.equal((await fetch(base + fake.url)).status, 404);
  const saved = await staff("PUT", url, {
    ...material,
    content: "Tanpa lampiran.",
  });
  assert.equal("files" in saved.json, false);
});
test("course: tambah, ubah, hapus, dan pemeriksaan materi", async () => {
  const staff = await login("staf"),
    guest = browser();
  const data = {
    title: "Farmasi",
    category: "Obat",
    desc: "Pengelolaan obat.",
    group: "topics",
    color: "blue",
    icon: "book",
  };
  const list = async () => (await guest("GET", "/courses")).json;
  assert.equal((await guest("POST", "/courses", data)).status, 401);
  assert.equal(
    (await staff("POST", "/courses", { ...data, icon: "x" })).status,
    400,
  );
  const { id } = (await staff("POST", "/courses", data)).json;
  assert.match(id, /^farmasi-[0-9a-f]{6}$/);
  const url = "/courses/" + id;
  assert.equal((await guest("PUT", url, data)).status, 401);
  assert.equal((await guest("DELETE", url)).status, 401);
  const material = {
    courseId: id,
    title: "Dosis obat",
  };
  assert.equal((await staff("POST", "/materials", material)).status, 201);
  assert.equal(
    (await staff("POST", "/materials", { ...material, courseId: "tidak-ada" }))
      .status,
    400,
  );
  const edited = await staff("PUT", url, {
    ...data,
    title: "Apotek",
    desc: "",
  });
  assert.deepEqual([edited.json.title, edited.json.desc], ["Apotek", ""]);
  // Course bawaan diubah lewat ID aslinya; ID asing tidak membuat course baru.
  assert.equal((await staff("PUT", "/courses/gp", data)).status, 200);
  assert.equal((await staff("PUT", "/courses/asing", data)).status, 404);
  assert.equal((await staff("DELETE", "/courses/asing")).status, 404);
  assert.equal((await staff("DELETE", "/courses/specialist")).status, 200);
  assert.equal((await staff("DELETE", url)).status, 200);
  assert.equal((await staff("DELETE", url)).status, 404);
  assert.equal((await staff("PUT", url, data)).status, 404);
  assert.deepEqual(
    (await list())
      .filter((c: { hidden?: boolean }) => c.hidden)
      .map((c: { id: string }) => c.id)
      .sort(),
    [id, "specialist"],
  );
  assert.equal((await staff("POST", "/materials", material)).status, 400);
});
test("agenda lama yang masih memiliki jenis dan kapasitas tetap dapat diubah", async () => {
  const { default: mongoose } = await import("mongoose");
  const staff = await login("staf");
  const event = { title: "Ujian teori", date: day(7), time: "20:00" };
  await mongoose.connection.collection("events").insertOne({
    ...event,
    id: "lama",
    type: "Ujian bersama",
    capacity: 1,
    attendees: ["guest:a"],
    createdBy: "staf",
  });
  assert.equal((await browser()("POST", "/events/lama/join")).status, 201);
  const put = (data: object) =>
    staff("PUT", "/events/lama", { ...event, ...data });
  assert.equal((await put({ desc: "Ruang 2" })).status, 200);
  assert.equal((await put({ date: day(-1) })).status, 400);
  assert.equal((await put({ capacity: 2 })).status, 400);
});
test("pengelola mengubah dan menghapus appointment", async () => {
  const boss = await login("boss"),
    guest = browser();
  const [a, b] = await Promise.all(
    [guest, browser()].map((x) => x("POST", "/appointments", booking(day(40)))),
  );
  const edit = {
    ...booking(day(40)),
    title: "Judul baru",
    status: "Disetujui",
  };
  const put = (who: typeof guest, id: string, data: object = {}) =>
    who("PUT", "/appointments/" + id, { ...edit, ...data });
  assert.equal((await put(guest, a.json.id)).status, 401);
  assert.equal((await put(boss, a.json.id)).status, 200);
  assert.equal((await put(boss, b.json.id)).status, 409);
  assert.equal((await put(boss, b.json.id, { date: day(-1) })).status, 400);
  const [mine] = (await guest("GET", "/appointments")).json;
  assert.deepEqual([mine.title, mine.status], ["Judul baru", "Disetujui"]);
  // Status yang diubah kembali melepas slot untuk pengajuan lain.
  assert.equal(
    (await put(boss, a.json.id, { status: "Dibatalkan" })).status,
    200,
  );
  assert.equal((await put(boss, b.json.id)).status, 200);
  const url = "/appointments/" + a.json.id;
  assert.equal((await guest("DELETE", url)).status, 401);
  assert.equal((await boss("DELETE", url)).status, 200);
  assert.equal((await boss("DELETE", url)).status, 404);
  assert.deepEqual((await guest("GET", "/appointments")).json, []);
});
test("kontak: pesan dibersihkan dan dibatasi", async () => {
  const data = { name: "Budi\n`x", role: "Direksi" };
  assert.equal((await browser()("POST", "/contact", data)).status, 201);
  assert.match(messages[0], /Nama: Budi {2}x\n/);
  assert.equal((await browser()("POST", "/contact", data)).status, 429);
});
test("terjemahan Inggris tersimpan dan hilang bila tidak dikirim lagi", async () => {
  const staff = await login("staf"),
    guest = browser();
  const cases = [
    [
      "/courses",
      {
        title: "Gizi",
        category: "Nutrisi",
        desc: "",
        group: "topics",
        color: "mint",
        icon: "book",
      },
      { title: "Nutrition", category: "Diet", desc: "" },
    ],
    [
      "/announcements",
      { title: "Libur", content: "Besok libur." },
      { title: "Holiday", content: "Tomorrow is a holiday." },
    ],
    [
      "/events",
      { title: "Pelatihan", date: day(8), time: "20:00" },
      { title: "Training", desc: "" },
    ],
    [
      "/materials",
      {
        courseId: "sop",
        title: "Triase",
        sections: [{ label: "", steps: [{ title: "Periksa", text: "" }] }],
      },
      {
        title: "Triage",
        content: "",
        sections: [{ label: "", steps: [{ title: "Check", text: "" }] }],
      },
    ],
  ] as const;
  for (const [path, item, en] of cases) {
    const { status, json } = await staff("POST", path, { ...item, en });
    assert.equal(status, 201);
    const find = async () =>
      (await guest("GET", path)).json.find(
        (x: { id: string }) => x.id === json.id,
      );
    const url = `${path}/${json.id}`;
    assert.deepEqual((await find()).en, en);
    assert.equal(
      (await staff("PUT", url, { ...item, en: { ...en, x: "y" } })).status,
      400,
    );
    const changed = { ...en, title: "Changed" };
    assert.equal(
      (await staff("PUT", url, { ...item, en: changed })).status,
      200,
    );
    assert.deepEqual((await find()).en, changed);
    assert.equal((await staff("PUT", url, item)).status, 200);
    assert.equal("en" in (await find()), false);
    await staff("DELETE", url);
  }
});
