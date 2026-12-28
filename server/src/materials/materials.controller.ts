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
import { materialInput } from "./material.model.js";
import { MaterialsService } from "./materials.service.js";
@Controller("api/materials")
export class MaterialsController {
  constructor(
    @Inject(AuthService) private readonly auth: AuthService,
    @Inject(MaterialsService) private readonly materials: MaterialsService,
  ) {}
  @Get() list() {
    return this.materials.list();
  }
  @Post() async create(@Req() req: Request, @Body() body: unknown) {
    const actor = await this.auth.diklat(req);
    return this.materials.create(actor, validate(materialInput, body));
  }
  @Put(":id") async update(
    @Req() req: Request,
    @Param("id") id: string,
    @Body() body: unknown,
  ) {
    const actor = await this.auth.diklat(req);
    return this.materials.update(actor, id, validate(materialInput, body));
  }
  @Delete(":id") async remove(@Req() req: Request, @Param("id") id: string) {
    await this.materials.remove(await this.auth.diklat(req), id);
    return { ok: true };
  }
}
