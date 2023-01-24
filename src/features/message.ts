import { ActionRowBuilder, ButtonBuilder, ButtonStyle, EmbedBuilder, Message, MessageActionRowComponentBuilder, TextChannel, ThreadChannel } from 'discord.js';
import ExtendedClient from '../classes/Client';
import i18n from '../i18n';

// eslint-disable-next-line no-useless-escape
export const messageReExp = /(https:\/\/)?[-a-zA-Z0-9@:%._\+~#=]{0,256}\.?discord\.com\/channels\/[0-9]{0,22}\/[0-9]{0,22}\/[0-9]{0,22}/gim;

// eslint-disable-next-line no-useless-escape
const tenorReExp = /(https:\/\/)?[-a-zA-Z0-9@:%._\+~#=]{0,256}\.?tenor\.com\/view\/.{8,256}/gim;

export async function messageEmbed(client:ExtendedClient, m:Message) {
    const name = m.member?.displayName == undefined ? m.author.username : m.member.displayName,
        embeds: EmbedBuilder[] = [ new EmbedBuilder()
            .setAuthor({ name:`${name}`, iconURL:m.author.displayAvatarURL({ forceStatic:true }) })
            .setColor(client.config.colors.embed)
            .setTimestamp(m.createdAt)],
        images = m.attachments.filter((a) => a.contentType && ['image/png', 'image/jpeg', 'image/gif'].includes(a.contentType));
    if (m.content) {
        embeds[0].setDescription(m.content);
    }
    const firstURL = images.first()?.url;
    if (images.size > 1) {
        let first = true, count = 0;
        images.forEach(a => {
            if (first && firstURL) {
                first = false;
                embeds[0].setURL('https://test.locl').setImage(firstURL);
            }
            else {
                embeds.push(new EmbedBuilder().setURL('https://test.locl').setImage(a.url));
                if (count == 3) return;
            }
            count++;
        });
    }
    else if (firstURL) {
        embeds[0].setImage(firstURL);
    }
    else if (embeds.length == 1 && !embeds[0].data.url) {
        const match = tenorReExp.exec(m.content)?.[0];
        if (match) {
            const res = await fetch(`${match}.gif`, { method:'GET' });
            embeds[0].setImage(res.url);
        }
    }

    return embeds;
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

