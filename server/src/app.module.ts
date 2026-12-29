import { Module, type INestApplication } from "@nestjs/common";
import type { NestExpressApplication } from "@nestjs/platform-express";
import type { Request, Response } from "express";
import { AnnouncementsModule } from "./announcements/announcements.module.js";
import { AppointmentsModule } from "./appointments/appointments.module.js";
import { AuthModule } from "./auth/auth.module.js";
import { clientOrigin } from "./config.js";
import { ContactModule } from "./contact/contact.module.js";
import { CoursesModule } from "./courses/courses.module.js";
import { DatabaseModule } from "./database/database.module.js";
import { EventsModule } from "./events/events.module.js";
import { MAX_FILE_BYTES, MAX_IMAGE_BYTES } from "./images/image.model.js";
import { ImagesModule } from "./images/images.module.js";
import { HealthController } from "./health.controller.js";
import { MaterialsModule } from "./materials/materials.module.js";
@Module({
  imports: [
    DatabaseModule,
    AuthModule,
    AnnouncementsModule,
    AppointmentsModule,
    CoursesModule,
    EventsModule,
    ImagesModule,
    MaterialsModule,
    ContactModule,
  ],
  controllers: [HealthController],
})
export class AppModule {}
// Header keamanan dan pemeriksaan Origin (CSRF) untuk semua mutasi.
export function secure(app: INestApplication) {
  app.use((req: Request, res: Response, next: () => void) => {
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Cache-Control", "no-store");
    if (
      !["GET", "HEAD", "OPTIONS"].includes(req.method) &&
      req.headers.origin !== clientOrigin()
    )
      return res.status(403).json({ message: "Origin tidak diizinkan" });
    next();
  });
  // Materi panjang beserta terjemahannya bisa melebihi batas bawaan 100 KB.
  (app as NestExpressApplication).useBodyParser("json", { limit: "1mb" });
  // Unggahan dikirim sebagai file mentah, bukan JSON.
  (app as NestExpressApplication).useBodyParser("raw", {
    type: ["image/*"],
    limit: MAX_IMAGE_BYTES,
  });
  (app as NestExpressApplication).useBodyParser("raw", {
    type: "application/octet-stream",
    limit: MAX_FILE_BYTES,
  });
}
