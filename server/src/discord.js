import { Client, GatewayIntentBits, PermissionFlagsBits } from 'discord.js';
import { config, discordReady } from './config.js';
import { hasAccess, listActive, revokeAccess } from './session.js';

let client = null;
let ready = false;

export function isReady() {
  return ready;
}

export function status() {
  if (!discordReady()) {
    return {
      ready: false,
      reason: 'DISCORD_TOKEN / DISCORD_GUILD_ID / DISCORD_TEMP_ROLE_ID belum diisi',
    };
  }
  return { ready, reason: ready ? null : 'menghubungkan ke Discord' };
}

export async function startBot() {
  if (!discordReady()) return status();

  client = new Client({
    intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMembers],
  });

  client.on('clientReady', () => {
    ready = true;
    console.log(`[discord] tersambung sebagai ${client.user.tag}`);
  });

  client.on('error', (error) => {
    console.error('[discord] error:', error.message);
  });

  // Pintu masuk satu-satunya adalah web: siapa pun yang mencoba connect tanpa
  // jendela akses aktif kita kick dari voice channel.
  client.on('voiceStateUpdate', async (before, after) => {
    if (!after.channelId || after.channelId === before.channelId) return;
    const member = after.member;
    if (!member || member.user.bot) return;

    const entitled = member.roles.cache.has(config.discord.tempRoleId);
    if (!entitled) {
      await kickFromVoice(member, after.channelId);
      return;
    }

    const label = labelForChannelId(after.channelId);
    if (!label) return;

    if (!hasAccess(member.id, label)) {
      // Role sudah dicabut manual atau jendela waktu habis.
      await kickFromVoice(member, after.channelId);
    }
  });

  await client.login(config.discord.token);
  return status();
}

function labelForChannelId(channelId) {
  for (const [label, id] of Object.entries(config.discord.channels)) {
    if (id === channelId) return label;
  }
  return null;
}

async function kickFromVoice(member, channelId) {
  try {
    await member.voice.disconnect('Akses voice hanya lewat web Standalone');
    console.log(`[discord] ${member.user.tag} dikeluarkan dari ${channelId}`);
  } catch (error) {
    console.error(`[discord] gagal mengeluarkan ${member.user.tag}:`, error.message);
  }
}

export async function grantVoiceAccess(discordUserId, channelLabel) {
  if (!ready || !client) {
    throw new Error('Bot Discord belum siap');
  }

  const guild = await client.guilds.fetch(config.discord.guildId);
  const member = await guild.members.fetch(discordUserId).catch(() => null);
  if (!member) {
    throw new Error('User Discord itu tidak ada di server');
  }

  const role = await guild.roles.fetch(config.discord.tempRoleId);
  if (!role) {
    throw new Error('Role sementara tidak ditemukan di server');
  }

  if (!role.permissions.has(PermissionFlagsBits.Connect)) {
    throw new Error('Role sementara belum punya izin Connect ke voice');
  }

  await member.roles.add(role, 'Standalone: akses voice dibuka lewat web');
  return { granted: true, memberTag: member.user.tag };
}

export async function revokeVoiceAccess(discordUserId, channelLabel) {
  if (!ready || !client) {
    throw new Error('Bot Discord belum siap');
  }

  const guild = await client.guilds.fetch(config.discord.guildId);
  const member = await guild.members.fetch(discordUserId).catch(() => null);
  if (!member) return { revoked: false, reason: 'user tidak di server' };

  const labelStillActive = listActive().some(
    (entry) => entry.discordUserId === discordUserId && entry.channelLabel !== channelLabel
  );

  // Jangan cabut role kalau user masih memegang jendela akses untuk channel lain.
  if (labelStillActive) {
    return { revoked: false, reason: 'masih ada akses lain aktif' };
  }

  await member.roles.remove(config.discord.tempRoleId, 'Standalone: sesi selesai');
  return { revoked: true, memberTag: member.user.tag };
}

export { revokeAccess };
