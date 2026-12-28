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
import { courseInput } from "./course.model.js";
import { CoursesService } from "./courses.service.js";
@Controller("api/courses")
export class CoursesController {
  constructor(
    @Inject(AuthService) private readonly auth: AuthService,
    @Inject(CoursesService) private readonly courses: CoursesService,
  ) {}
  @Get() list() {
    return this.courses.list();
  }
  @Post() async create(@Req() req: Request, @Body() body: unknown) {
    const actor = await this.auth.diklat(req);
    return this.courses.create(actor, validate(courseInput, body));
  }
  @Put(":id") async update(
    @Req() req: Request,
    @Param("id") id: string,
    @Body() body: unknown,
  ) {
    const actor = await this.auth.diklat(req);
    return this.courses.update(actor, id, validate(courseInput, body));
  }
  @Delete(":id") async remove(@Req() req: Request, @Param("id") id: string) {
    await this.courses.remove(await this.auth.diklat(req), id);
    return { ok: true };
  }
}
