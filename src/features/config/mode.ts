import { Guild } from 'discord.js';
import { guildSettings, OperationModes } from '../../Modal/guild.js';

export function setMode(guild: Guild, mode:OperationModes = 0) {
    return guildSettings.findOneAndUpdate({ guildId: guild.id }, { mode: mode });
}