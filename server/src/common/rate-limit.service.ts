import { HttpException, Inject, Injectable } from "@nestjs/common";
import { DatabaseService, isDuplicate } from "../database/database.service.js";
import { RateLimitModel } from "./rate-limit.model.js";
@Injectable()
export class RateLimitService {
  constructor(@Inject(DatabaseService) private readonly db: DatabaseService) {}
  async hit(key: string, seconds: number) {
    const limits = await this.db.use(RateLimitModel);
    const now = Date.now();
    await limits.deleteOne({ _id: key, expiresAt: { $lte: new Date(now) } });
    try {
      await limits.create({
        _id: key,
        expiresAt: new Date(now + seconds * 1000),
      });
    } catch (e) {
      if (isDuplicate(e))
        throw new HttpException("Tunggu sebelum mengirim kembali.", 429);
      throw e;
    }
  }
}
