import { Events, Guild } from 'discord.js';
import Event from '../../Classes/Event.js';
import { guildSettings } from '../../Modal/guild.js';

export default new Event({
    name: Events.GuildUpdate,
    execute: async (oldGuild: Guild, newGuild: Guild) => {
        if (oldGuild.name === newGuild.name) {
            return;
        }
        await guildSettings.findOneAndUpdate({ guildId: newGuild.id }, { name: newGuild.name });
    }
});