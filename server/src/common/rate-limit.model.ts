import { Schema, model } from "mongoose";
export type RateLimit = { _id: string; expiresAt: Date; count?: number };
const schema = new Schema<RateLimit>(
  {
    _id: { type: String, required: true },
    expiresAt: { type: Date, required: true },
    count: Number,
  },
  { versionKey: false },
);
schema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
export const RateLimitModel = model<RateLimit>("RateLimit", schema, "limits");
