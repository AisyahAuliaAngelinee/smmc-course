import { Schema, model } from "mongoose";
export type Session = {
  key: string;
  userId: string;
  name: string;
  expiresAt: Date;
};
const session = new Schema<Session>(
  {
    key: { type: String, required: true },
    userId: { type: String, required: true },
    name: { type: String, required: true },
    expiresAt: { type: Date, required: true },
  },
  { versionKey: false },
);
session.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
export const SessionModel = model<Session>("Session", session, "sessions");
export type OAuthState = { key: string; expiresAt: Date };
const oauth = new Schema<OAuthState>(
  {
    key: { type: String, required: true },
    expiresAt: { type: Date, required: true },
  },
  { versionKey: false },
);
oauth.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
export const OAuthStateModel = model<OAuthState>("OAuthState", oauth, "oauth");
