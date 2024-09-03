/**
 * This file exports a chat input command for providing information about the bot.
 * The command displays an embed containing the bot's name, description, and additional information.
 * It also includes buttons for support and inviting the bot to a server.
 */

import {
    ActionRowBuilder, ButtonBuilder, ButtonStyle, EmbedBuilder, MessageActionRowComponentBuilder
} from 'discord.js';
import { localize } from '../bot.js';
import { ChatInputCommand } from '../Classes/index.js';
import { quoteBlue } from '../features/quote/types.js';

export const ns = 'info'; // Namespace for localization

export default new ChatInputCommand()
    .setBuilder((builder) => builder
        .setName('info') // Sets the name of the command using localization
        .setDescription('Get Info about Quote bot') // Sets the description of the command using localization
        .setNameLocalizations(localize.discordLocalizationRecord('info-name', 'info')) // Sets the localized names for the command
        .setDescriptionLocalizations(localize.discordLocalizationRecord('info-description', ns)) // Sets the localized descriptions for the command
        .setDMPermission(true) // Sets the command to be available in DMs
    )
    .setExecute(async (interaction) => {
        
        // Determines the locale based on the channel (guild or DM)
        let locale = interaction.locale;
        if (interaction.inGuild()) {
            locale = interaction.guildLocale;
        }

        const { client } = interaction;
        const embed = new EmbedBuilder()
            .setTitle(`${client.user?.username}`) // Sets the title of the embed as the bot's username
            .setDescription(localize.t('info-embed', ns, locale)) // Sets the description of the embed using localization
            .setFields(
                {
                    name: localize.t('info-programlang', ns, locale), value: `Node.Js ${process.version}`, inline: true 
                } // Adds a field for the programming language used by the bot (Node.js)
            )
            .setColor(quoteBlue); // Sets the color of the embed

        const row = new ActionRowBuilder<MessageActionRowComponentBuilder>()
            .addComponents(
                new ButtonBuilder()
                    .setURL('discord://discord.gg/WsBXJCHz5G') // Sets the URL to navigate when the button is clicked (support server invite)
                    .setLabel(localize.t('info-support', ns, locale)) // Sets the label of the button using localization
                    .setStyle(ButtonStyle.Link), // Sets the style of the button as a link
                new ButtonBuilder()
                    .setURL('discord://discord.com/api/oauth2/authorize?client_id=1065105541313077458&permissions=292057860096&scope=bot') // Sets the URL to navigate when the button is clicked (bot invite link)
                    .setLabel(localize.t('info-invite', ns, locale)) // Sets the label of the button using localization
                    .setStyle(ButtonStyle.Link) // Sets the style of the button as a link
            );

        interaction.reply({
            embeds: [embed], // Sends the embed as part of the reply
            components: [row] // Sends the action row with the buttons as part of the reply
        });
    });