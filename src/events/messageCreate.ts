import { ActionRowBuilder, ChannelType, EmbedBuilder, Events, Message, MessageActionRowComponentBuilder, PermissionsBitField } from 'discord.js';
import { getForumEmbeds, getMessageEmbeds, jumpButton, messageReExp } from '../features/message';
import { Event } from '../interfaces';

// eslint-disable-next-line no-useless-escape


const event: Event = {
    name: Events.MessageCreate,
    once: false,
    execute: async (client, message: Message) => {
        // console.log(message);
        if (!message.inGuild() || message.author == client.user) { return; }
        let match: RegExpExecArray | null,
            embeds: EmbedBuilder[] = [],
            render: EmbedBuilder[] | undefined,
            jumpRow: ActionRowBuilder<MessageActionRowComponentBuilder> | undefined,
            linkedMessage: Message<true> | undefined;
        while ((match = messageReExp.exec(message.content)) != null) {
            // console.log(match);
            const linkedIds = match[0].split('discord.com/channels/')[1].split('/');

            if (linkedIds[0] != message.guildId) { continue; }

            const channel = message.guild.channels.cache.find((_g, k) => k == linkedIds[1]);

            if (!channel) { continue; }

            if (channel.type == ChannelType.PublicThread && linkedIds.length == 2) {

                linkedMessage = (await channel.messages.fetch({ limit:channel.messageCount ? channel.messageCount + 1 : 1, cache: false })).sort().first();

                if (!linkedMessage) { continue; }

                render = await getForumEmbeds(client, channel, linkedMessage);

                if (render) { embeds = render; }
                jumpRow = jumpButton(linkedMessage.url, linkedMessage.guild.preferredLocale, true);
            }
            else if ((channel.type != ChannelType.GuildCategory && channel.type != ChannelType.GuildStageVoice) && (channel.permissionsFor(message.guild.roles.everyone).has(PermissionsBitField.Flags.ViewChannel) || channel.id == message.channelId)) {
                linkedMessage = await channel.messages.fetch(linkedIds[2]);
                // console.log(linkedMessage);
                if (!linkedMessage) { continue; }
                embeds = await getMessageEmbeds(client, linkedMessage);
                jumpRow = jumpButton(linkedMessage.url, linkedMessage.guild.preferredLocale, false);
            }

            if (!linkedMessage || !jumpRow) { continue; }
            await message.reply({
                embeds: embeds,
                components: [jumpRow],
                allowedMentions: { repliedUser:false },
            }).catch(console.log);

        }
    },
};

export default event;