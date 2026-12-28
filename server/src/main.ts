import "reflect-metadata";
import { NestFactory } from "@nestjs/core";
import { AppModule, secure } from "./app.module.js";
import { env } from "./config.js";
async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  secure(app);
  await app.listen(Number(env.PORT || 4000), "0.0.0.0");
}
bootstrap();
