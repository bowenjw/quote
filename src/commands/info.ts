/**
 * This file exports a chat input command for providing information about the bot.
 * The command displays an embed containing the bot's name, description, and additional information.
 * It also includes buttons for support and inviting the bot to a server.
 */

import {
    ActionRowBuilder,
    ButtonBuilder,
    ButtonStyle,
    EmbedBuilder,
    InteractionContextType,
    MessageFlags,
    SlashCommandBuilder
} from 'discord.js';
import { ChatInputCommand } from '../Classes/index.js';
import { defaultLocale } from '../locales/index.js';
import { buttonLabelCode, buttonLabelForwarding, buttonLabelInvite, buttonLabelSupport, commandDescription, commandName, embedDescription } from '../locales/info.js';
import { quoteBlue } from '../types.js';

export const ns = 'info'; // Namespace for localization

export default new ChatInputCommand({
    builder: new SlashCommandBuilder()
        .setName(commandName[defaultLocale] ?? 'info') // Sets the name of the command using localization
        .setDescription( commandDescription[defaultLocale] ??'Get Info about Quote bot') // Sets the description of the command using localization
        .setNameLocalizations(commandName) // Sets the localized names for the command
        .setDescriptionLocalizations(commandDescription) // Sets the localized descriptions for the command
        .setContexts(InteractionContextType.Guild, InteractionContextType.PrivateChannel), // Sets the command to be available in DMs
    execute: (interaction) => {

        const { client, locale } = interaction;
        const embed = new EmbedBuilder()
            .setTitle(`${client.user?.username}`) // Sets the title of the embed as the bot's username
            .setDescription(embedDescription[locale] ?? 'Get Info about Quote bot') // Sets the description of the embed using localization
            .setThumbnail(client.user.avatarURL({forceStatic: true}))
            .setColor(quoteBlue); // Sets the color of the embed

        const rowOne = new ActionRowBuilder<ButtonBuilder>()
            .addComponents([
                new ButtonBuilder()
                    .setURL('discord://discord.com/oauth2/authorize?client_id=1065105541313077458&permissions=292057861120&integration_type=0&scope=bot') // Sets the URL to navigate when the button is clicked (bot invite link)
                    .setLabel(buttonLabelInvite[locale] ?? 'Add bot') // Sets the label of the button using localization
                    .setEmoji('🤖')
                    .setStyle(ButtonStyle.Link), // Sets the style of the button as a link, support(locale, ns)]);
                new ButtonBuilder()
                    .setURL('discord://discord.gg/WsBXJCHz5G') // Sets the URL to navigate when the button is clicked (support server invite)
                    .setLabel(buttonLabelSupport[locale] ?? 'Join Support Server') // Sets the label of the button using localization
                    .setEmoji('🆘')
                    .setStyle(ButtonStyle.Link) // Sets the style of the button as a link]);
            ]);
        const rowTwo = new ActionRowBuilder<ButtonBuilder>()
            .addComponents([
                new ButtonBuilder()
                    .setURL('https://support.discord.com/hc/en-us/articles/24640649961367-Message-Forwarding')
                    .setLabel(buttonLabelForwarding[locale] ?? 'Learn About Message Forwarding')
                    .setEmoji('📨')
                    .setStyle(ButtonStyle.Link),
                new ButtonBuilder()
                    .setURL('https://github.com/bowenjw/quote')
                    .setLabel(buttonLabelCode[locale] ??'See the Code')
                    .setEmoji('💾')
                    .setStyle(ButtonStyle.Link)
            ])

        void interaction.reply({
            flags: MessageFlags.Ephemeral,
            embeds: [embed], // Sends the embed as part of the reply
            components: [rowOne, rowTwo] // Sends the action row with the buttons as part of the reply
        })
    }
})