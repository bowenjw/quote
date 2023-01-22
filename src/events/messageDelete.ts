import { Events, Message } from 'discord.js';
import { Event } from '../interfaces';

const event: Event = {
    name: Events.MessageDelete,
    once: false,
    execute: async (client, message: Message) => {
        if (!message.inGuild()) { return; }
        message.channel.messages.valueOf().filter((m) => m.reference?.messageId == message.id && m.author == client.user).forEach((m) => m.delete());
    },
};

export default event;