import { Global, Module } from "@nestjs/common";
import { RateLimitService } from "../common/rate-limit.service.js";
import { DatabaseService } from "./database.service.js";
@Global()
@Module({
  providers: [DatabaseService, RateLimitService],
  exports: [DatabaseService, RateLimitService],
})
export class DatabaseModule {}
