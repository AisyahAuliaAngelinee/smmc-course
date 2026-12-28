import { BadRequestException } from "@nestjs/common";
import { createHash, randomBytes } from "node:crypto";
import type { Request, Response } from "express";
import { z } from "zod";
import { isProduction } from "../config.js";
export const hash = (s: string) => createHash("sha256").update(s).digest("hex");
export const token = () => randomBytes(32).toString("base64url");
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
