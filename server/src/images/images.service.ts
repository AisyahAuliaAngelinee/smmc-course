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
import { ImageModel, imageType } from "./image.model.js";
const PATH = "/api/images/";
@Injectable()
export class ImagesService {
  constructor(@Inject(DatabaseService) private readonly db: DatabaseService) {}
  async create(actor: Actor, data: unknown) {
    const type = Buffer.isBuffer(data) ? imageType(data) : "";
    if (!type)
      throw new BadRequestException(
        "File harus berupa gambar PNG, JPG, WebP, atau GIF.",
      );
    await this.removeUnused();
    const id = randomUUID();
    const images = await this.db.use(ImageModel);
    await images.create({
      id,
      type,
      data: data as Buffer,
      createdAt: new Date(),
      createdBy: actor.userId,
    });
    return { url: PATH + id };
  }
  async find(id: string) {
    const images = await this.db.use(ImageModel);
    const image = await images.findOne({ id });
    if (!image) throw new NotFoundException("Data tidak ditemukan");
    return image;
  }
  // Gambar yang batal disimpan atau sudah diganti dibuang setelah satu hari.
  private async removeUnused() {
    const materials = await this.db.use(MaterialModel);
    const used = (await materials.distinct("sections.steps.image"))
      .filter((url) => typeof url === "string" && url.startsWith(PATH))
      .map((url) => String(url).slice(PATH.length));
    const images = await this.db.use(ImageModel);
    await images.deleteMany({
      id: { $nin: used },
      createdAt: { $lt: new Date(Date.now() - 86400000) },
    });
  }
}
