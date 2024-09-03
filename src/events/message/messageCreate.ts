/**
 * This file exports an event handler for the 'messageCreate' event.
 * The event is triggered when a message is created in a guild.
 */

import {
    Events,
    Message
} from 'discord.js';
import { Event } from '../../Classes/index.js';
import { guildSettings } from '../../Classes/Settings/modal.js';
import { quoteMessage } from '../../features/quote/features.js';

// Namespace for message-related keys
export const ns = 'message';

export default new Event()
    .setName(Events.MessageCreate) // Sets the name of the event to 'messageCreate'
    .setOnce(false) // Specifies that the event can be triggered multiple times
    .setExecute(async (message: Message) => {
        if (!message.inGuild()) return;
        const {
            client, partial, guildId, guild
        } = message;
        const settings = await guildSettings.exists({ guildId });
        if (settings == null) {
            await guildSettings.create({ guildId, name: guild.name });
        }
        if (partial) {
            client.emit(Events.Debug, 'Fetching partial message ...');
            await message.fetch(true).catch(e => client.emit(Events.Error, e));
        }
        if (message.inGuild()) {
            quoteMessage(message);
        }
        
        
    });