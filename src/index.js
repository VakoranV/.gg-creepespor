import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import { ActivityType, Client, GatewayIntentBits } from 'discord.js';

dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const logsDir = path.join(rootDir, 'logs');

const config = {
  token: process.env.DISCORD_TOKEN || '',
  guildId: process.env.GUILD_ID || '',
  inviteCode: normalizeInviteCode(process.env.INVITE_CODE || ''),
  botNickname: process.env.BOT_NICKNAME || '',
  updateIntervalMs: parseInterval(process.env.UPDATE_INTERVAL_SECONDS)
};

const missing = Object.entries({
  DISCORD_TOKEN: config.token,
  GUILD_ID: config.guildId,
  INVITE_CODE: config.inviteCode
})
  .filter(([, value]) => !value)
  .map(([key]) => key);

if (missing.length > 0) {
  console.error(`Eksik .env ayarlari: ${missing.join(', ')}`);
  process.exit(1);
}

await fs.mkdir(logsDir, { recursive: true });

const client = new Client({
  intents: [GatewayIntentBits.Guilds]
});

let updateTimer = null;

client.once('ready', async (readyClient) => {
  console.log(`[ready] ${readyClient.user.tag} aktif.`);
  await syncNickname();
  await updatePresence();

  updateTimer = setInterval(() => {
    void updatePresence();
  }, config.updateIntervalMs);
  updateTimer.unref?.();
});

client.on('error', (error) => {
  console.error('[discord:error]', error);
});

await client.login(config.token);

async function syncNickname() {
  if (!config.botNickname) return;

  const guild = await client.guilds.fetch(config.guildId).catch(() => null);
  const me = guild?.members.me || await guild?.members.fetchMe().catch(() => null);
  if (!me) return;

  if (me.nickname === config.botNickname) return;

  await me.setNickname(config.botNickname, 'Invite bot gorunumu').catch((error) => {
    console.warn(`[nickname] Degistirilemedi: ${error.message}`);
  });
}

async function updatePresence() {
  try {
    const url = `https://discord.com/api/v10/invites/${encodeURIComponent(config.inviteCode)}?with_counts=true`;
    const response = await fetch(url, {
      headers: {
        Authorization: `Bot ${config.token}`
      }
    });

    if (!response.ok) {
      throw new Error(`Invite bilgisi alinamadi: HTTP ${response.status}`);
    }

    const invite = await response.json();
    const online = Number(invite.approximate_presence_count || 0);
    const total = Number(invite.approximate_member_count || 0);
    const activity = `${online} aktif | ${total} uye | discord.gg/${config.inviteCode}`;

    client.user.setPresence({
      status: 'online',
      activities: [{ type: ActivityType.Watching, name: activity }]
    });

    console.log(`[presence] ${activity}`);
  } catch (error) {
    console.warn(`[presence] Guncellenemedi: ${error.message}`);
  }
}

function normalizeInviteCode(value) {
  return String(value)
    .trim()
    .replace(/^https?:\/\/(www\.)?discord\.gg\//i, '')
    .replace(/^https?:\/\/(www\.)?discord\.com\/invite\//i, '')
    .replace(/\/.*$/, '');
}

function parseInterval(value) {
  const seconds = Number(value);
  if (!Number.isFinite(seconds)) return 60000;
  return Math.max(30, seconds) * 1000;
}

async function shutdown(signal) {
  console.log(`[shutdown] ${signal}`);
  if (updateTimer) clearInterval(updateTimer);
  client.destroy();
  process.exit(0);
}

process.on('SIGINT', () => void shutdown('SIGINT'));
process.on('SIGTERM', () => void shutdown('SIGTERM'));

