import { Events, Guild } from 'discord.js';
import Event from '../../Classes/Event.js';
import { guildSettings } from '../../Modal/guild.js';

export default new Event({
    name: Events.GuildCreate,
    execute: async (guild: Guild) => {
        await guildSettings.create({ guildId: guild.id, name: guild.name });
    }
});