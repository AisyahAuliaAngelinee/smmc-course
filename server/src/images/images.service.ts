import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { randomUUID } from "node:crypto";
import type { Actor } from "../auth/auth.service.js";
import { DatabaseService } from "../database/database.service.js";
import { MaterialModel } from "../materials/material.model.js";
import {
  ImageModel,
  fileType,
  imageType,
  isFileAllowed,
} from "./image.model.js";
const PATH = "/api/images/",
  FILE_PATH = "/api/files/";
@Injectable()
export class ImagesService {
  constructor(@Inject(DatabaseService) private readonly db: DatabaseService) {}
  async create(actor: Actor, data: unknown) {
    const type = Buffer.isBuffer(data) ? imageType(data) : "";
    if (!type)
      throw new BadRequestException(
        "File harus berupa gambar PNG, JPG, WebP, atau GIF.",
      );
    return { url: PATH + (await this.save(actor, type, data as Buffer)) };
  }
  async createFile(actor: Actor, rawName: unknown, data: unknown) {
    const name = String(rawName ?? "")
      .replace(/[\p{Cc}/\\]/gu, "")
      .trim();
    if (
      !Buffer.isBuffer(data) ||
      !data.length ||
      name.length > 200 ||
      !isFileAllowed(name)
    )
      throw new BadRequestException("Jenis file tidak didukung.");
    const id = await this.save(actor, fileType(data, name), data, name);
    return { url: FILE_PATH + id, name, size: data.length };
  }
  private async save(actor: Actor, type: string, data: Buffer, name?: string) {
    await this.removeUnused();
    const id = randomUUID();
    const images = await this.db.use(ImageModel);
    await images.create({
      id,
      name,
      type,
      data,
      createdAt: new Date(),
      createdBy: actor.userId,
    });
    return id;
  }
  async find(id: string) {
    const images = await this.db.use(ImageModel);
    const image = await images.findOne({ id });
    if (!image) throw new NotFoundException("Data tidak ditemukan");
    return image;
  }
  // Gambar dan lampiran yang batal disimpan atau sudah diganti dibuang setelah satu hari.
  private async removeUnused() {
    const materials = await this.db.use(MaterialModel);
    const urls = await Promise.all([
      materials.distinct("images"),
      materials.distinct("sections.steps.image"),
      materials.distinct("files.url"),
    ]);
    const used = urls.flat().map((url) => String(url).split("/").pop() || "");
    const images = await this.db.use(ImageModel);
    await images.deleteMany({
      id: { $nin: used },
      createdAt: { $lt: new Date(Date.now() - 86400000) },
    });
  }
}
