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
  // Kuota bersama per jendela waktu; penambahan atomik agar tidak lolos lewat permintaan serentak.
  async quota(key: string, max: number, seconds: number) {
    const limits = await this.db.use(RateLimitModel);
    const window = Math.floor(Date.now() / (seconds * 1000));
    const used = await limits.findOneAndUpdate(
      { _id: `${key}:${window}` },
      {
        $inc: { count: 1 },
        $setOnInsert: { expiresAt: new Date((window + 1) * seconds * 1000) },
      },
      { upsert: true, returnDocument: "after" },
    );
    if ((used?.count ?? 0) > max)
      throw new HttpException(
        "Pengajuan tamu sedang penuh. Coba lagi nanti.",
        429,
      );
  }
}
