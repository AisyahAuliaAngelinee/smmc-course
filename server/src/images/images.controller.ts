import {
  Body,
  Controller,
  Get,
  Inject,
  Param,
  Post,
  Req,
  Res,
} from "@nestjs/common";
import type { Request, Response } from "express";
import { AuthService } from "../auth/auth.service.js";
import { ImagesService } from "./images.service.js";
@Controller("api/images")
export class ImagesController {
  constructor(
    @Inject(AuthService) private readonly auth: AuthService,
    @Inject(ImagesService) private readonly images: ImagesService,
  ) {}
  // Isi permintaan adalah file gambar mentah; lihat secure() di app.module.ts.
  @Post() async create(@Req() req: Request, @Body() body: unknown) {
    return this.images.create(await this.auth.diklat(req), body);
  }
  @Get(":id") async show(@Param("id") id: string, @Res() res: Response) {
    const image = await this.images.find(id);
    res.setHeader("Content-Type", image.type);
    res.setHeader("Content-Security-Policy", "default-src 'none'; sandbox");
    // Isi sebuah ID tidak pernah berubah.
    res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
    res.end(image.data);
  }
}
