import {
  Inject,
  Injectable,
  ServiceUnavailableException,
} from "@nestjs/common";
import { z } from "zod";
import type { Actor } from "../auth/auth.service.js";
import { DiscordService } from "../auth/discord.service.js";
import { RateLimitService } from "../common/rate-limit.service.js";
import { env } from "../config.js";
export const contactInput = z
  .object({
    name: z.string().trim().min(2).max(80),
    role: z.enum(["Staff Management", "Direksi"]),
  })
  .strict();
@Injectable()
export class ContactService {
  constructor(
    @Inject(DiscordService) private readonly discord: DiscordService,
    @Inject(RateLimitService) private readonly rate: RateLimitService,
  ) {}
  async send(actor: Actor, v: z.infer<typeof contactInput>) {
    // Batas global: cookie tamu mudah dihapus, sedangkan pesan ini me-mention Direksi.
    await this.rate.hit("contact:global", 30);
    await this.rate.hit("contact:" + actor.userId, 300);
    const channelId = env.DISCORD_CHAT_OOC_CHANNEL_ID!,
      roleId = env.DISCORD_DIREKSI_ROLE_ID!;
    const channel = await this.discord.channel(channelId);
    if (channel?.guild_id !== env.DISCORD_GUILD_ID)
      throw new ServiceUnavailableException(
        "Channel bukan bagian dari server SMMC",
      );
    await this.discord.sendMessage(
      channelId,
      `<@&${roleId}> Permohonan akses SMMC Course\nNama: ${v.name.replace(/[\r\n`]/g, " ")}\nRole: ${v.role}\nDiscord ID: ${actor.guest ? "tamu, belum login" : actor.userId}`,
      roleId,
    );
  }
}
