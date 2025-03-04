/**
 * This file exports an event handler for the 'messageDelete' event.
 * The event is triggered when a message is deleted in a guild.
 */

import { Events, Message, MessageReferenceType, OmitPartialGroupDMChannel, PartialMessage } from 'discord.js';
import { Event } from '../../Classes/index.js';
import { getLinkedMessages } from '../../features/index.js';


export default new Event({
    name: Events.MessageDelete,
    once: false,
    execute: (message: OmitPartialGroupDMChannel<Message<boolean> | PartialMessage>) => {
        if (!message.inGuild()) {
            return; 
        }
        
        // Find and delete all messages sent by the bot that reference the deleted message
        void message.channel.messages.fetch().then(async (messages) => {
            const linkedmessages = await getLinkedMessages(message)
            const guildIds = linkedmessages?.map((m) => m.guildId)
            const channelIds = linkedmessages?.map((m) => m.channelId)
            const messageIds = linkedmessages?.map((m) => m.id)


            const toBeDeleted = messages.filter((m) => m.reference?.type == MessageReferenceType.Forward &&
                guildIds?.includes(m.reference.guildId!) &&
                channelIds?.includes(m.reference.channelId) &&
                messageIds?.includes(m.reference.messageId!) &&
                m.author == m.client.user);
            // console.log(toBeDeleted)
            void toBeDeleted.first()?.delete();
        });
    }
});