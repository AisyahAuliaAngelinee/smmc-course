import { Body, Controller, Inject, Post, Req, Res } from "@nestjs/common";
import type { Request, Response } from "express";
import { AuthService } from "../auth/auth.service.js";
import { validate } from "../common/http.js";
import { required } from "../config.js";
import { ContactService, contactInput } from "./contact.service.js";
@Controller("api/contact")
export class ContactController {
  constructor(
    @Inject(AuthService) private readonly auth: AuthService,
    @Inject(ContactService) private readonly contact: ContactService,
  ) {}
  @Post() async send(
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
    @Body() body: unknown,
  ) {
    required(
      "DISCORD_BOT_TOKEN",
      "DISCORD_CHAT_OOC_CHANNEL_ID",
      "DISCORD_DIREKSI_ROLE_ID",
    );
    const data = validate(contactInput, body);
    await this.contact.send(await this.auth.writer(req, res), data);
    return { ok: true };
  }
}
