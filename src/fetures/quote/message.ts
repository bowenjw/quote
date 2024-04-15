import {
    ActionRowBuilder, ButtonBuilder, ButtonStyle,
    ChannelType, EmbedBuilder, GuildForumTagEmoji, Locale,
    Message, MessageActionRowComponentBuilder, PublicThreadChannel
} from 'discord.js';
import { ExtraColor } from '../../Classes/index.js';
import { ns } from '../../events/messageCreate.js';
import { localize } from '../../i18n.js';

// Regular expression to match Discord message URLs
export const messageReExp = /(https:\/\/)?[-a-zA-Z0-9@:%._\+~#=]{0,256}\.?discord\.com\/channels\/[0-9]{0,22}\/[0-9]{0,22}(\/[0-9]{0,22})?$/gim;

// Regular expression to match Tenor GIF URLs
const tenorReExp = /(https:\/\/)?[-a-zA-Z0-9@:%._\+~#=]{0,256}\.?tenor\.com\/view\/.{8,256}/gim;

/**
 * Returns the embeds for a message.
 * @param m - The message object.
 * @returns An array of EmbedBuilder objects representing the message embeds.
 */
export function getMessageEmbeds(m: Message<true>) {
    // Determine the display name of the author
    const name = m.member?.displayName == undefined ? m.author.username : m.member.displayName;

    // Create an array to store the EmbedBuilder objects
    const embeds: EmbedBuilder[] = [new EmbedBuilder()
        .setAuthor({
            name: `${name}`,
            iconURL: m.author.displayAvatarURL({ forceStatic: true })
        })
        .setColor(ExtraColor.EmbedGray)
        .setTimestamp(m.createdAt)];

    // Add media (images, gifs) to the embeds
    return addMediaToEmbeds(embeds, m);
}

/**
 * Creates a jump button for a URL.
 * @param url - The URL for the button.
 * @param locale - The locale for localization.
 * @param forum - A boolean indicating whether it is a forum jump button.
 * @returns An ActionRowBuilder with the jump button.
 */
export function jumpButton(url: string, locale: Locale, forum: boolean) {
    // Create a new ActionRowBuilder and add a ButtonBuilder component to it
    return new ActionRowBuilder<MessageActionRowComponentBuilder>()
        .addComponents(new ButtonBuilder()
            .setURL(url)
            .setStyle(ButtonStyle.Link)
            .setLabel(localize.t(forum ? 'forum-jump' : 'message-jump', ns, locale)));
}

/**
 * Returns the embeds for a forum thread message.
 * @param thread - The public thread channel object.
 * @param message - The message object.
 * @returns An array of EmbedBuilder objects representing the forum embeds.
 */
export async function getForumEmbeds(thread: PublicThreadChannel, message: Message<true>) {
    // Check if the thread is a GuildForum type, otherwise return
    if (thread.parent?.type != ChannelType.GuildForum) return;

    // Get the author name and avatar URL
    let authorName = message.member?.displayName;
    let authorAvatarURL = message.member?.displayAvatarURL({ forceStatic: true });
    if (!authorName) {
        authorName = message.author.username; 
    }
    if (!authorAvatarURL) {
        authorAvatarURL = message.author.displayAvatarURL({ forceStatic: true }); 
    }

    // Create an embed for the forum thread
    const embed = [new EmbedBuilder()
        .setAuthor({ iconURL: authorAvatarURL, name: authorName })
        .setTitle(thread.name)
        .setDescription(message.content || null)
        .setColor(ExtraColor.EmbedGray)
        .setTimestamp(thread.createdAt)];

    // Add tags to the embed if available
    if (thread.appliedTags.length != 0) {
        let tags = '';
        thread.parent.availableTags.filter(tag => thread.appliedTags.includes(tag.id)).forEach(tag => tags += `${getEmoji(tag.emoji)} \`${tag.name}\`, `);
        embed[0].setFields({
            name: localize.t('forum-tags', ns, thread.guild.preferredLocale),
            value: tags.slice(0, -2)
        });
    }

    // Add media (images, gifs) to the embeds
    return addMediaToEmbeds(embed, message);
}

/**
 * Adds media (images, gifs) to the embeds.
 * @param embeds - The array of EmbedBuilder objects representing the embeds.
 * @param m - The message object.
 * @returns The updated array of EmbedBuilder objects with media added.
 */
async function addMediaToEmbeds(embeds: EmbedBuilder[], m: Message<true>) {
    // Filter attachments to only include images
    // console.log(m.attachments);
    const images = m.attachments.filter((a) => a.contentType && [ 'image/png', 'image/jpeg', 'image/gif' ].includes(a.contentType));

    // Set the message content as the description of the first embed
    if (m.content) {
        embeds[0].setDescription(m.content);
    }

    // Get the URL of the first image attachment
    const firstURL = images.first()?.url;

    // Add multiple images as separate embeds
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
    // Set the URL of the first image as the image of the first embed
    else if (firstURL) {
        embeds[0].setImage(firstURL);
    }
    // If no image is present, check for Tenor GIF URLs in the message content and set the GIF as the image
    else if (embeds.length == 1 && !embeds[0].data.url) {
        const match = tenorReExp.exec(m.content)?.[0];
        if (match) {
            const res = await fetch(`${match}.gif`, { method: 'GET' });
            embeds[0].setImage(res.url);
        }
    }

    return embeds;
}

/**
 * Returns the emoji string for a guild forum tag.
 * @param emoji - The emoji object.
 * @returns The emoji string.
 */
function getEmoji(emoji: GuildForumTagEmoji | null) {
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