import {
  Body,
  Controller,
  Delete,
  Get,
  Inject,
  Param,
  Post,
  Put,
  Req,
} from "@nestjs/common";
import type { Request } from "express";
import { AuthService } from "../auth/auth.service.js";
import { validate } from "../common/http.js";
import { announcementInput } from "./announcement.model.js";
import { AnnouncementsService } from "./announcements.service.js";
@Controller("api/announcements")
export class AnnouncementsController {
  constructor(
    @Inject(AuthService) private readonly auth: AuthService,
    @Inject(AnnouncementsService)
    private readonly announcements: AnnouncementsService,
  ) {}
  @Get() list() {
    return this.announcements.list();
  }
  @Post() async create(@Req() req: Request, @Body() body: unknown) {
    const actor = await this.auth.diklat(req);
    return this.announcements.create(actor, validate(announcementInput, body));
  }
  @Put(":id") async update(
    @Req() req: Request,
    @Param("id") id: string,
    @Body() body: unknown,
  ) {
    await this.auth.diklat(req);
    return this.announcements.update(id, validate(announcementInput, body));
  }
  @Delete(":id") async remove(@Req() req: Request, @Param("id") id: string) {
    await this.auth.diklat(req);
    await this.announcements.remove(id);
    return { ok: true };
  }
}
