import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Inject,
  Param,
  Post,
  Put,
  Req,
  Res,
} from "@nestjs/common";
import type { Request, Response } from "express";
import { AuthService } from "../auth/auth.service.js";
import { validate } from "../common/http.js";
import { futureTime } from "../policy.js";
import { eventInput } from "./event.model.js";
import { EventsService } from "./events.service.js";
@Controller("api/events")
export class EventsController {
  constructor(
    @Inject(AuthService) private readonly auth: AuthService,
    @Inject(EventsService) private readonly events: EventsService,
  ) {}
  @Get() async list(@Req() req: Request) {
    return this.events.list(await this.auth.actor(req));
  }
  @Post() async create(@Req() req: Request, @Body() body: unknown) {
    const actor = await this.auth.diklat(req);
    const data = validate(eventInput, body);
    if (!futureTime(data.date, data.time))
      throw new BadRequestException(
        "Pilih jadwal mendatang, maksimal satu tahun.",
      );
    return this.events.create(actor, data);
  }
  @Put(":id") async update(
    @Req() req: Request,
    @Param("id") id: string,
    @Body() body: unknown,
  ) {
    await this.auth.diklat(req);
    await this.events.update(id, validate(eventInput, body));
    return { ok: true };
  }
  @Delete(":id") async remove(@Req() req: Request, @Param("id") id: string) {
    await this.auth.diklat(req);
    await this.events.remove(id);
    return { ok: true };
  }
  @Post(":id/join") async join(
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
    @Param("id") id: string,
  ) {
    await this.events.join(await this.auth.writer(req, res), id);
    return { ok: true };
  }
}
