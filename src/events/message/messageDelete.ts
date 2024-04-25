/**
 * This file exports an event handler for the 'messageDelete' event.
 * The event is triggered when a message is deleted in a guild.
 */

import { Events, Message } from 'discord.js';
import { Event } from '../../Classes/index.js';

export default new Event()
    .setName(Events.MessageDelete) // Sets the name of the event to 'messageDelete'
    .setOnce(false) // Specifies that the event can be triggered multiple times
    .setExecute(async (message: Message) => {
        // If the message is not in a guild, return
        if (!message.inGuild()) {
            return; 
        }
        // console.log(message.deletable);
        // Find and delete all messages sent by the bot that reference the deleted message
        const messages = await message.channel.messages.fetch();
        const toBeDeleted = messages.filter((m) => m.reference?.messageId == message.id && m.author == m.client.user);
        // console.log(toBeDeleted);
        toBeDeleted.forEach(async (m) => (await m.fetch(true)).delete());
    });