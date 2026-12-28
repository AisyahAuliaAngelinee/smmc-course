import { Body, Controller, Get, Inject, Post, Req } from "@nestjs/common";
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
}
