import {
  Body,
  Controller,
  Get,
  Inject,
  Param,
  Post,
  Query,
  Req,
  Res,
} from "@nestjs/common";
import type { Request, Response } from "express";
import { AuthService } from "../auth/auth.service.js";
import { ImagesService } from "./images.service.js";
// Lampiran materi: dibuka di tab baru bila aman ditampilkan, selain itu diunduh.
@Controller("api/files")
export class FilesController {
  constructor(
    @Inject(AuthService) private readonly auth: AuthService,
    @Inject(ImagesService) private readonly images: ImagesService,
  ) {}
  @Post() async create(
    @Req() req: Request,
    @Query("name") name: unknown,
    @Body() body: unknown,
  ) {
    const actor = await this.auth.diklat(req);
    return this.images.createFile(actor, name, body);
  }
  @Get(":id") async show(@Param("id") id: string, @Res() res: Response) {
    const file = await this.images.find(id);
    const inline = file.type !== "application/octet-stream";
    const name = encodeURIComponent(file.name || id).replace(
      /['()*]/g,
      (c) => "%" + c.charCodeAt(0).toString(16).toUpperCase(),
    );
    res.setHeader("Content-Type", file.type);
    res.setHeader(
      "Content-Disposition",
      `${inline ? "inline" : "attachment"}; filename*=UTF-8''${name}`,
    );
    // Penampil PDF bawaan browser tidak berjalan di dalam sandbox.
    if (file.type !== "application/pdf")
      res.setHeader("Content-Security-Policy", "default-src 'none'; sandbox");
    res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
    res.end(file.data);
  }
}
