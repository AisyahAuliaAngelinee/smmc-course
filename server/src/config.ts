import { ServiceUnavailableException } from "@nestjs/common";
export const env = process.env;
export const isProduction = () => env.NODE_ENV === "production";
export const clientOrigin = () => env.CLIENT_ORIGIN || "http://localhost:3000";
export function required(...keys: string[]) {
  if (keys.some((k) => !env[k]))
    throw new ServiceUnavailableException(
      "Integrasi belum dikonfigurasi. Hubungi pengelola.",
    );
}
