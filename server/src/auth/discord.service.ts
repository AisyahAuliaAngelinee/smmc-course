import {
  Injectable,
  ServiceUnavailableException,
  UnauthorizedException,
} from "@nestjs/common";
import { env } from "../config.js";
type Member = {
  roles: string[];
  nick?: string | null;
  avatar?: string | null;
  user: {
    id: string;
    username: string;
    global_name?: string | null;
    avatar?: string | null;
  };
};
export type Profile = { roles: string[]; name: string; avatar: string };
// Nama dan foto khusus server didahulukan, lalu profil umum pengguna.
export function toProfile(guildId: string, m: Member): Profile {
  const { user } = m;
  const cdn = "https://cdn.discordapp.com/";
  const avatar = m.avatar
    ? `guilds/${guildId}/users/${user.id}/avatars/${m.avatar}.png?size=128`
    : user.avatar
      ? `avatars/${user.id}/${user.avatar}.png?size=128`
      : `embed/avatars/${(BigInt(user.id) >> 22n) % 6n}.png`;
  return {
    roles: m.roles,
    name: m.nick || user.global_name || user.username,
    avatar: cdn + avatar,
  };
}
@Injectable()
export class DiscordService {
  private async request(path: string, init: RequestInit = {}): Promise<any> {
    return this.read(await this.send(path, init));
  }
  private send(path: string, init: RequestInit) {
    return fetch("https://discord.com/api/v10" + path, {
      ...init,
      signal: AbortSignal.timeout(10000),
    });
  }
  private async read(r: globalThis.Response): Promise<any> {
    if (!r.ok) {
      if (r.status === 404) return null;
      throw new ServiceUnavailableException(
        "Discord sementara tidak tersedia. Coba lagi.",
      );
    }
    return r.json();
  }
  private get bot() {
    return { Authorization: `Bot ${env.DISCORD_BOT_TOKEN}` };
  }
  authorizeUrl(state: string, authorized = false) {
    const q = new URLSearchParams({
      client_id: env.DISCORD_CLIENT_ID!,
      redirect_uri: env.DISCORD_REDIRECT_URI!,
      response_type: "code",
      scope: "identify guilds.members.read",
      state,
      // Izin baru saja diberikan, jadi tidak perlu ditanyakan lagi.
      ...(authorized ? { prompt: "none" } : {}),
    });
    return "https://discord.com/oauth2/authorize?" + q;
  }
  async userFromCode(
    code: string,
  ): Promise<{ id: string; accessToken: string }> {
    const r = await fetch("https://discord.com/api/oauth2/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        client_id: env.DISCORD_CLIENT_ID!,
        client_secret: env.DISCORD_CLIENT_SECRET!,
        grant_type: "authorization_code",
        code,
        redirect_uri: env.DISCORD_REDIRECT_URI!,
      }),
      signal: AbortSignal.timeout(10000),
    });
    if (!r.ok) throw new UnauthorizedException("Discord login gagal");
    const t = (await r.json()) as { access_token: string };
    const u = await this.request("/users/@me", {
      headers: { Authorization: `Bearer ${t.access_token}` },
    });
    if (!u?.id) throw new UnauthorizedException();
    return { id: u.id, accessToken: t.access_token };
  }
  // Memakai izin guilds.members.read milik pengguna, jadi tidak perlu bot di server.
  async member(accessToken: string): Promise<Profile | null> {
    const r = await this.send(
      `/users/@me/guilds/${env.DISCORD_GUILD_ID}/member`,
      { headers: { Authorization: `Bearer ${accessToken}` } },
    );
    if (r.status === 401) throw new UnauthorizedException();
    const m: Member | null = await this.read(r);
    return m && toProfile(env.DISCORD_GUILD_ID!, m);
  }
  channel(id: string): Promise<{ guild_id?: string } | null> {
    return this.request("/channels/" + id, { headers: this.bot });
  }
  // Mention dibatasi pada satu role agar isi pesan tidak dapat me-mention pihak lain.
  async sendMessage(channelId: string, content: string, roleId: string) {
    await this.request(`/channels/${channelId}/messages`, {
      method: "POST",
      headers: { ...this.bot, "Content-Type": "application/json" },
      body: JSON.stringify({
        content,
        allowed_mentions: { parse: [], roles: [roleId] },
      }),
    });
  }
}
