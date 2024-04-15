/**
 * This file exports an event handler for the 'messageCreate' event.
 * The event is triggered when a message is created in a guild.
 */

import {
    ActionRowBuilder,
    ChannelType,
    EmbedBuilder,
    Events,
    Message,
    MessageActionRowComponentBuilder,
    PermissionsBitField
} from 'discord.js';
import { Event } from '../Classes';
import {
    getForumEmbeds, getMessageEmbeds, jumpButton, messageReExp
} from '../fetures/quote';

// Namespace for message-related keys
export const ns = 'message';

export default new Event()
    .setName(Events.MessageCreate) // Sets the name of the event to 'messageCreate'
    .setOnce(false) // Specifies that the event can be triggered multiple times
    .setExecute(async (client, message: Message) => {
        // console.log(message);
        if (!message.inGuild() || message.author == client.user) {
            return; 
        } // If the message is not in a guild or sent by the bot itself, return

        let match: RegExpExecArray | null,
            embeds: EmbedBuilder[] = [],
            render: EmbedBuilder[] | undefined,
            jumpRow: ActionRowBuilder<MessageActionRowComponentBuilder> | undefined,
            linkedMessage: Message<true> | undefined;

        // Iterate over matches of the messageReExp regex in the message content
        while ((match = messageReExp.exec(message.content)) != null) {
            // console.log(match);
            const linkedIds = match[0].split('discord.com/channels/')[1].split('/');

            if (linkedIds[0] != message.guildId) {
                continue; 
            } // If the linked guild ID doesn't match the current guild, skip to the next match

            const channel = message.guild.channels.cache.find((_g, k) => k == linkedIds[1]);

            if (!channel) {
                continue; 
            } // If the channel corresponding to the linked channel ID is not found, skip to the next match

            if (channel.type == ChannelType.PublicThread && linkedIds.length == 2) {
                linkedMessage = await channel.fetchStarterMessage() || undefined;

                if (!linkedMessage) {
                    continue; 
                } // If the starter message in the thread is not found, skip to the next match

                render = await getForumEmbeds(channel, linkedMessage);

                if (render) {
                    embeds = render; 
                }
                jumpRow = jumpButton(linkedMessage.url, linkedMessage.guild.preferredLocale, true);
            }
            else if (
                (channel.type != ChannelType.GuildCategory && channel.type != ChannelType.GuildStageVoice) &&
                (channel.permissionsFor(message.guild.roles.everyone).has(PermissionsBitField.Flags.ViewChannel) ||
                    channel.id == message.channelId)
            ) {
                linkedMessage = await channel.messages.fetch(linkedIds[2]);

                if (!linkedMessage) {
                    continue; 
                } // If the linked message is not found, skip to the next match

                embeds = await getMessageEmbeds(linkedMessage);
                jumpRow = jumpButton(linkedMessage.url, linkedMessage.guild.preferredLocale, false);
            }

            if (!linkedMessage || !jumpRow) {
                continue; 
            }

            await message
                .reply({
                    embeds: embeds,
                    components: [jumpRow],
                    allowedMentions: { repliedUser: false }
                })
                .catch(console.log);
        }
    });