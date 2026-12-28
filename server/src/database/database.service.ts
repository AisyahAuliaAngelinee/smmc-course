import {
  Injectable,
  OnApplicationShutdown,
  ServiceUnavailableException,
} from "@nestjs/common";
import mongoose, { type Model } from "mongoose";
import { env } from "../config.js";
export const isDuplicate = (e: unknown) =>
  (e as { code?: number } | null)?.code === 11000;
@Injectable()
export class DatabaseService implements OnApplicationShutdown {
  private connection?: Promise<void>;
  // Koneksi dibuat saat pertama dibutuhkan agar server tetap hidup tanpa MongoDB.
  private connect() {
    if (!env.MONGODB_URI)
      throw new ServiceUnavailableException("MongoDB belum dikonfigurasi");
    return (this.connection ??= this.open(env.MONGODB_URI).catch((e) => {
      this.connection = undefined;
      throw e;
    }));
  }
  private async open(uri: string) {
    await mongoose.connect(uri, {
      dbName: env.MONGODB_DB || "smmc_course",
      autoIndex: false,
      autoCreate: false,
    });
    // Index unik mencegah slot ganda, jadi harus siap sebelum query pertama.
    await Promise.all(
      Object.values(mongoose.models).map((m) => m.createIndexes()),
    );
  }
  // Semua akses model lewat sini supaya koneksi dan index dipastikan siap.
  async use<T extends Model<any>>(model: T): Promise<T> {
    await this.connect();
    return model;
  }
  async onApplicationShutdown() {
    await mongoose.disconnect();
  }
}
