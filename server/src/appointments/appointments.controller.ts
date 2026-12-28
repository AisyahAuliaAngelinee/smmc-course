import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Inject,
  Param,
  Patch,
  Post,
  Put,
  Req,
  Res,
} from "@nestjs/common";
import type { Request, Response } from "express";
import { AuthService } from "../auth/auth.service.js";
import { validate } from "../common/http.js";
import { futureDate } from "../policy.js";
import {
  appointmentEdit,
  appointmentInput,
  statusInput,
} from "./appointment.model.js";
import { AppointmentsService } from "./appointments.service.js";
@Controller("api/appointments")
export class AppointmentsController {
  constructor(
    @Inject(AuthService) private readonly auth: AuthService,
    @Inject(AppointmentsService)
    private readonly appointments: AppointmentsService,
  ) {}
  @Get() async list(@Req() req: Request) {
    return this.appointments.list(await this.auth.actor(req));
  }
  @Post() async create(
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
    @Body() body: unknown,
  ) {
    const data = validate(appointmentInput, body);
    if (!futureDate(data.date, data.time))
      throw new BadRequestException(
        "Pilih jam bulat pada tanggal mendatang, maksimal satu tahun.",
      );
    return this.appointments.create(await this.auth.writer(req, res), data);
  }
  @Patch(":id") async update(
    @Req() req: Request,
    @Param("id") id: string,
    @Body() body: unknown,
  ) {
    const actor = await this.auth.actor(req);
    const { status } = validate(statusInput, body);
    await this.appointments.decide(actor, id, status);
    return { ok: true };
  }
  @Put(":id") async edit(
    @Req() req: Request,
    @Param("id") id: string,
    @Body() body: unknown,
  ) {
    const actor = await this.auth.diklat(req);
    await this.appointments.edit(actor, id, validate(appointmentEdit, body));
    return { ok: true };
  }
  @Delete(":id") async remove(@Req() req: Request, @Param("id") id: string) {
    await this.auth.diklat(req);
    await this.appointments.remove(id);
    return { ok: true };
  }
}
