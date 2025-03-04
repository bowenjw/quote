/**
 * This file exports an event handler for the 'messageCreate' event.
 * The event is triggered when a message is created in a guild.
 */

import {
    Events,
    Message,
    OmitPartialGroupDMChannel
} from 'discord.js';

import { Event } from '../../Classes/index.js';
import { getLinkedMessages } from '../../features/index.js';

// Namespace for message-related keys
export const ns = 'message';

export default new Event({
    name: Events.MessageCreate,  // Sets the name of the event to 'messageCreate'
    once: false, // Specifies that the event can be triggered multiple times
    execute: (message: OmitPartialGroupDMChannel<Message<boolean>>) => {
        if (!message.inGuild() || message.author === message.client.user)
            return

        void getLinkedMessages(message).then((messages) => {
            messages?.forEach((m) => {
                void m.forward(message.channel)
            })
        })
    }
});
