import { ActionRowBuilder, ButtonBuilder, ButtonStyle, ChannelType, EmbedBuilder, GuildForumTagEmoji, Locale, Message, MessageActionRowComponentBuilder, PublicThreadChannel } from 'discord.js';
import ExtendedClient from '../classes/Client';
import i18n from '../i18n';

// eslint-disable-next-line no-useless-escape
export const messageReExp = /(https:\/\/)?[-a-zA-Z0-9@:%._\+~#=]{0,256}\.?discord\.com\/channels\/[0-9]{0,22}\/[0-9]{0,22}(\/[0-9]{0,22})?$/gim;

// eslint-disable-next-line no-useless-escape
const tenorReExp = /(https:\/\/)?[-a-zA-Z0-9@:%._\+~#=]{0,256}\.?tenor\.com\/view\/.{8,256}/gim;

export function getMessageEmbeds(client:ExtendedClient, m:Message<true>) {
    const name = m.member?.displayName == undefined ? m.author.username : m.member.displayName,
        embeds: EmbedBuilder[] = [ new EmbedBuilder()
            .setAuthor({ name:`${name}`, iconURL:m.author.displayAvatarURL({ forceStatic:true }) })
            .setColor(client.config.colors.embed)
            .setTimestamp(m.createdAt)];
    return addMediaToEmbeds(embeds, m);
}

export function jumpButton(url:string, locale:Locale, forum:boolean) {
    return new ActionRowBuilder<MessageActionRowComponentBuilder>()
        .addComponents(new ButtonBuilder()
            .setURL(url)
            .setStyle(ButtonStyle.Link)
            .setLabel(i18n(locale, forum ? 'forum-jump' : 'message-jump')));
}

export async function getForumEmbeds(client:ExtendedClient, thread:PublicThreadChannel, message: Message<true>) {
    if (thread.parent?.type != ChannelType.GuildForum) return;
    let authorName = message.member?.displayName,
        authorAvatarURL = message.member?.displayAvatarURL({ forceStatic:true });
    if (!authorName) { authorName = message.author.username; }
    if (!authorAvatarURL) {authorAvatarURL = message.author.displayAvatarURL({ forceStatic:true }); }

    const embed = [new EmbedBuilder()
        .setAuthor({ iconURL:authorAvatarURL, name:authorName })
        .setTitle(thread.name)
        .setDescription(message.content || null)
        .setColor(client.config.colors.embed)
        .setTimestamp(thread.createdAt)];

    if (thread.appliedTags.length != 0) {
        let tags = '';
        thread.parent.availableTags.filter(tag => thread.appliedTags.includes(tag.id)).forEach(tag => tags += `${getEmoji(tag.emoji)} \`${tag.name}\`, `);
        embed[0].setFields({ name: i18n(thread.guild.preferredLocale, 'forum-tags'), value: tags.slice(0, -2) });
    }

    // console.log(embed);
    return addMediaToEmbeds(embed, message);
}

async function addMediaToEmbeds(embeds:EmbedBuilder[], m:Message<true>) {
    const images = m.attachments.filter((a) => a.contentType && ['image/png', 'image/jpeg', 'image/gif'].includes(a.contentType));
    if (m.content) {
        embeds[0].setDescription(m.content);
    }

    const firstURL = images.first()?.url;
    if (images.size > 1) {
        let first = true, count = 0;
        images.forEach(a => {
            if (first && firstURL) {
                first = false;
                embeds[0].setURL('https://test.local').setImage(firstURL);
            }
            else {
                embeds.push(new EmbedBuilder().setURL('https://test.local').setImage(a.url));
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

function getEmoji(emoji:GuildForumTagEmoji | null) {
    if (emoji == null) {
        return '';
    }
    else if (emoji.id == null) {
        return emoji.name;
    }
    else {
        return `<:${emoji.name}:${emoji.id}>`;
    }
}