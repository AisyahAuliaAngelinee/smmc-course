import { BadRequestException } from "@nestjs/common";
import {
  createCipheriv,
  createDecipheriv,
  createHash,
  randomBytes,
} from "node:crypto";
import type { Request, Response } from "express";
import { z } from "zod";
import { isProduction } from "../config.js";
export const hash = (s: string) => createHash("sha256").update(s).digest("hex");
export const token = () => randomBytes(32).toString("base64url");
// Kunci berasal dari cookie sesi. Database hanya menyimpan hash cookie, sehingga
// isi database saja tidak cukup untuk membuka token.
const sealKey = (secret: string) =>
  createHash("sha256")
    .update("seal:" + secret)
    .digest();
export function seal(text: string, secret: string) {
  const iv = randomBytes(12);
  const c = createCipheriv("aes-256-gcm", sealKey(secret), iv);
  const data = Buffer.concat([c.update(text, "utf8"), c.final()]);
  return Buffer.concat([iv, c.getAuthTag(), data]).toString("base64url");
}
export function unseal(sealed: string, secret: string) {
  const b = Buffer.from(sealed, "base64url");
  const d = createDecipheriv(
    "aes-256-gcm",
    sealKey(secret),
    b.subarray(0, 12),
    { authTagLength: 16 },
  );
  d.setAuthTag(b.subarray(12, 28));
  return Buffer.concat([d.update(b.subarray(28)), d.final()]).toString("utf8");
}
export const cookie = (r: Request, k: string) =>
  (r.headers.cookie || "")
    .split(";")
    .map((v) => v.trim())
    .find((v) => v.startsWith(k + "="))
    ?.slice(k.length + 1) || "";
export function setCookie(r: Response, k: string, v: string, maxAge: number) {
  r.cookie(k, v, {
    httpOnly: true,
    secure: isProduction(),
    sameSite: "lax",
    path: "/api",
    maxAge,
  });
}
export function validate<T>(schema: z.ZodType<T>, body: unknown) {
  const result = schema.safeParse(body);
  if (!result.success) throw new BadRequestException("Data tidak valid");
  return result.data;
}
