import {
    ActionRowBuilder,
    ButtonBuilder,
    ButtonStyle,
    ChannelType,
    EmbedBuilder,
    GuildForumTagEmoji,
    Locale,
    Message,
    MessageActionRowComponentBuilder
} from 'discord.js';
import { ns } from '../../events/message/messageCreate.js';
import { localize } from '../../i18n.js';
import {
    quoteBlue, tenorReExp, validAttachmentTypes
} from './types.js';

export { getEmbed, getJumpButtonRow };

/**
 * Returns the embeds for a message.
 * @param m - The message object.
 * @returns An array of EmbedBuilder objects representing the message embeds.
 */
function getEmbed(m: Message<true>) {
    const {
        member, author, createdAt, client, guild, channel
    } = m;

    // Create an array to store the EmbedBuilder objects
    const embed = new EmbedBuilder()
        .setAuthor({
            name: member == null ? author.username : member.displayName,
            iconURL: author.displayAvatarURL({ forceStatic: true })
        })
        .setColor(quoteBlue)
        .setFooter({
            iconURL: client.user.displayAvatarURL(),
            text: localize.t('embed-footer', ns, guild.preferredLocale)
        });

    if (channel.isThread() && channel.parent && channel.parent.type == ChannelType.GuildForum) {
        // Add tags to the embed if available
        if (channel.appliedTags.length != 0) {
            let tags = '';
            channel.parent.availableTags.filter(tag => 
                channel.appliedTags.includes(tag.id))
                .forEach(tag => tags += `\`${getStringFromTagEmoji(tag.emoji)} ${tag.name}\`, `);
            embed.setFields({
                name: localize.t('forum-tags', ns, guild.preferredLocale),
                value: tags.slice(0, -2)
            });
        }
        embed.setTitle(channel.name)
            .setTimestamp(channel.createdAt);
    }
    else {
        embed.setTimestamp(createdAt);
    }

    // Add media (images, gifs) to the embeds
    return addMediaToEmbed(embed, m);
}

/**
 * Adds media (images, gifs) to the embeds.
 * @param embeds - The array of EmbedBuilder objects representing the embeds.
 * @param m - The message object.
 * @returns The updated array of EmbedBuilder objects with media added.
 */
async function addMediaToEmbed(embed: EmbedBuilder, m: Message<true>) {
    const embeds = [embed];

    const { attachments, content } = m;
    // Filter attachments to only include images
    // m.client.emit(Events.Debug, m.attachments.toJSON().toString());
    const images = attachments.filter((a) => 
        a.contentType && 
        validAttachmentTypes.includes(a.contentType));

    // Set the message content as the description of the first embed
    if (content) {
        embeds[0].setDescription(content || null);
    }

    // Get the URL of the first image attachment
    const firstURL = images.first()?.url;

    // Add multiple images as separate embeds
    if (images.size > 1) {
        let first = true, count = 0;
        images.forEach(a => {
            if (first && firstURL) {
                first = false;
                embeds[0].setURL('https://example.com/').setImage(firstURL);
            }
            else {
                embeds.push(new EmbedBuilder().setURL('https://example.com/').setImage(a.url));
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
        const match = tenorReExp.exec(content)?.[0];
        if (match) {
            const res = await fetch(`${match}.gif`, { method: 'GET' });
            embeds[0].setImage(res.url);
        }
    }

    return embeds;
}

/**
 * Creates a jump button for a URL.
 * @param url - The URL for the button.
 * @param locale - The locale for localization.
 * @param forum - A boolean indicating whether it is a forum jump button.
 * @returns An ActionRowBuilder with the jump button.
 */
function getJumpButtonRow(url: string, locale: Locale, forum: boolean) {
    // Create a new ActionRowBuilder and add a ButtonBuilder component to it
    return new ActionRowBuilder<MessageActionRowComponentBuilder>()
        .addComponents(new ButtonBuilder()
            .setURL(url)
            .setStyle(ButtonStyle.Link)
            .setLabel(localize.t(forum ? 'forum-jump' : 'message-jump', ns, locale)))
        .addComponents(new ButtonBuilder()
            .setURL('discord://discord.com/api/oauth2/authorize?client_id=1065105541313077458&permissions=292057860096&scope=bot')
            .setStyle(ButtonStyle.Link)
            .setLabel(localize.t('info-invite', 'info', locale)));
}

/**
 * Returns the emoji string for a guild forum tag.
 * @param emoji - The emoji object.
 * @returns The emoji string.
 */
function getStringFromTagEmoji(emoji: GuildForumTagEmoji | null) {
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