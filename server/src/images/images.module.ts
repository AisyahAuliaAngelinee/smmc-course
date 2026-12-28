import { Module } from "@nestjs/common";
import { AuthModule } from "../auth/auth.module.js";
import { FilesController } from "./files.controller.js";
import { ImagesController } from "./images.controller.js";
import { ImagesService } from "./images.service.js";
@Module({
  imports: [AuthModule],
  controllers: [ImagesController, FilesController],
  providers: [ImagesService],
})
export class ImagesModule {}
