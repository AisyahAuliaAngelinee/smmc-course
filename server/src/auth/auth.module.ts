import { Module } from "@nestjs/common";
import { AuthController } from "./auth.controller.js";
import { AuthService } from "./auth.service.js";
import { DiscordService } from "./discord.service.js";
@Module({
  controllers: [AuthController],
  providers: [AuthService, DiscordService],
  exports: [AuthService, DiscordService],
})
export class AuthModule {}
