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
        if (!message.inGuild()) {
            return; 
        } // If the message is not in a guild, return
        // Find and delete all messages sent by the bot that reference the deleted message
        message.channel.messages
            .valueOf()
            .filter((m) => m.reference?.messageId == message.id && m.author == m.client.user)
            .forEach((m) => m.delete());
    });