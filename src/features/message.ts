import { ActionRowBuilder, ButtonBuilder, ButtonStyle, EmbedBuilder, Message, MessageActionRowComponentBuilder, TextChannel, ThreadChannel } from 'discord.js';
import ExtendedClient from '../classes/Client';
import i18n from '../i18n';

// eslint-disable-next-line no-useless-escape
export const messageReExp = /(https:\/\/)?[-a-zA-Z0-9@:%._\+~#=]{0,256}\.?discord\.com\/channels\/[0-9]{0,22}\/[0-9]{0,22}\/[0-9]{0,22}/gim;

export function messageEmbed(client:ExtendedClient, m:Message) {
    const name = m.member?.displayName == undefined ? m.author.username : m.member.displayName,
        embed = new EmbedBuilder()
            .setAuthor({ name:`${name}`, iconURL:m.author.displayAvatarURL({ forceStatic:true }) })
            .setColor(client.config.colors.embed)
            .setTimestamp(m.createdAt),
        image = m.attachments.find((a) => a.contentType && ['image/png', 'image/jpeg', 'image/gif'].includes(a.contentType));
    if (image) {
        embed.setImage(image.url);
    }
    if (m.content) {
        embed.setDescription(m.content);
    }
    return embed;
}

export function jumbButton(m:Message<true>) {
    return new ActionRowBuilder<MessageActionRowComponentBuilder>()
        .addComponents(new ButtonBuilder()
            .setURL(m.url)
            .setStyle(ButtonStyle.Link)
            .setLabel(i18n(m.guild.preferredLocale, 'message-jump')));
}

export async function getMessage(client:ExtendedClient, linkedMessageIds:string[]) {
    const guild = client.guilds.cache.get(linkedMessageIds[0]);
    if (!guild) { return undefined; }

    const channel = guild.channels.cache.get(linkedMessageIds[1]) as ThreadChannel | TextChannel;
    if (!channel) { return undefined; }

    const linkedMessage = await channel.messages.fetch({ message:linkedMessageIds[2], cache:false, force:true });
    if (!linkedMessage) { return undefined; }
    return linkedMessage;
}

