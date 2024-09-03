import { Events, Guild } from 'discord.js';
import Event from '../../Classes/Event.js';
import { guildSettings } from '../../Modal/guild.js';

export default new Event({
    name: Events.GuildDelete,
    execute: async (guild: Guild) => {
        await guildSettings.findOneAndDelete({ guildId: guild.id });
    }
});