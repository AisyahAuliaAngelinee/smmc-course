import { Controller, Get } from "@nestjs/common";
import { env } from "./config.js";
@Controller("api/health")
export class HealthController {
  @Get() health() {
    return {
      status: "ok",
      databaseConfigured: !!env.MONGODB_URI,
      discordConfigured: !!env.DISCORD_CLIENT_ID,
    };
  }
}
