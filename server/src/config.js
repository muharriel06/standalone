export const ACCESS_WINDOW_MINUTES = Number(process.env.ACCESS_WINDOW_MINUTES ?? 120);

function parseChannels(raw) {
  if (!raw) return {};
  try {
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
    return parsed;
  } catch {
    return {};
  }
}

export const config = {
  port: Number(process.env.PORT ?? 8787),
  allowedOrigins: (process.env.ALLOWED_ORIGINS ?? 'http://localhost:5173,http://localhost:5174')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean),
  discord: {
    token: process.env.DISCORD_TOKEN?.trim() || '',
    guildId: process.env.DISCORD_GUILD_ID?.trim() || '',
    tempRoleId: process.env.DISCORD_TEMP_ROLE_ID?.trim() || '',
    channels: parseChannels(process.env.DISCORD_CHANNELS),
  },
};

export function discordReady() {
  return Boolean(config.discord.token && config.discord.guildId && config.discord.tempRoleId);
}

export function channelIdFor(label) {
  if (!label) return null;
  return config.discord.channels[label] ?? null;
}
