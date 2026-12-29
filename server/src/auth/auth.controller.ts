import {
  Controller,
  Get,
  HttpException,
  Inject,
  Post,
  Req,
  Res,
  UnauthorizedException,
} from "@nestjs/common";
import type { Request, Response } from "express";
import { cookie, setCookie } from "../common/http.js";
import { clientOrigin } from "../config.js";
import { AuthService, OAUTH_AGE, SESSION_AGE } from "./auth.service.js";
function loginFailed(res: Response, e: unknown) {
  const message =
    e instanceof HttpException
      ? e.message
      : "Login Discord gagal. Coba lagi beberapa saat lagi.";
  if (!(e instanceof HttpException)) console.error(e);
  setCookie(res, "smmc_oauth", "", 0);
  res.redirect(
    clientOrigin() +
      "/?" +
      new URLSearchParams({ login_error: message }).toString(),
  );
}
@Controller("api")
export class AuthController {
  constructor(@Inject(AuthService) private readonly auth: AuthService) {}
  private async start(res: Response) {
    const { state, url } = await this.auth.startLogin();
    setCookie(res, "smmc_oauth", state, OAUTH_AGE);
    return url;
  }
  @Get("auth/discord") async login(@Res() res: Response) {
    try {
      res.redirect(await this.start(res));
    } catch (e) {
      loginFailed(res, e);
    }
  }
  // Di HP, client membuka alamat ini di aplikasi Discord; lihat client/lib/discord-app.ts.
  @Get("auth/discord/url") async loginUrl(
    @Res({ passthrough: true }) res: Response,
  ) {
    return { url: await this.start(res) };
  }
  @Get("auth/callback") async callback(
    @Req() req: Request,
    @Res() res: Response,
  ) {
    try {
      if (req.query.error)
        throw new UnauthorizedException("Login Discord dibatalkan");
      const state = String(req.query.state || ""),
        code = String(req.query.code || "");
      if (!state || !code)
        throw new UnauthorizedException("OAuth state tidak valid");
      await this.auth.consumeState(state);
      if (state !== cookie(req, "smmc_oauth")) {
        // Di HP, aplikasi Discord bisa kembali ke browser lain yang tidak punya cookie ini.
        // Kodenya tidak dipakai; pengguna diminta mengulang dari browser yang sekarang.
        res.redirect(clientOrigin() + "/login?again=1");
        return;
      }
      const key = await this.auth.createSession(
        code,
        cookie(req, "smmc_session"),
      );
      setCookie(res, "smmc_oauth", "", 0);
      setCookie(res, "smmc_session", key, SESSION_AGE);
      res.redirect(clientOrigin() + "/?login=ok");
    } catch (e) {
      loginFailed(res, e);
    }
  }
  @Get("me") async me(@Req() req: Request) {
    const m = await this.auth.member(req);
    const { userId: id, name, role, title, avatar } = m;
    return { id, name, role, title, avatar };
  }
  @Post("logout") async logout(@Req() req: Request, @Res() res: Response) {
    await this.auth.endSession(cookie(req, "smmc_session"));
    setCookie(res, "smmc_session", "", 0);
    res.json({ ok: true });
  }
}
