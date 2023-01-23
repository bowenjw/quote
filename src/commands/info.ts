import { ActionRowBuilder, ButtonBuilder, ButtonStyle, EmbedBuilder, Locale, MessageActionRowComponentBuilder, SlashCommandBuilder } from 'discord.js';
import i18n, { localization } from '../i18n';
import { ChatInputCommand } from '../interfaces';

// Example slash command

const command: ChatInputCommand = {
    options: new SlashCommandBuilder()
        .setName(i18n(Locale.EnglishUS, 'info-name'))
        .setNameLocalizations(localization('info-name'))
        .setDescription(i18n(Locale.EnglishUS, 'info-description'))
        .setDescriptionLocalizations(localization('info-description'))
        .setDMPermission(true),
    global: true,
    execute: async (client, interaction) => {
        const locale = interaction.inGuild() ? interaction.guildLocale : interaction.locale,
            embed = new EmbedBuilder()
                .setTitle(`${client.user?.username}`)
                .setDescription(i18n(locale, 'info-embed'))
                .setFields(
                    { name:i18n(locale, 'info-programlang'), value:`Node.Js ${process.version}`, inline:true },
                )
                .setColor(client.config.colors.bot),
            row = new ActionRowBuilder<MessageActionRowComponentBuilder>()
                .addComponents(new ButtonBuilder()
                    .setURL('discord://discord.gg/WsBXJCHz5G')
                    .setLabel(i18n(locale, 'info-support'))
                    .setStyle(ButtonStyle.Link))
                .addComponents(new ButtonBuilder()
                    .setURL('discord://discord.com/api/oauth2/authorize?client_id=1065105541313077458&permissions=292057860096&scope=bot')
                    .setLabel(i18n(locale, 'info-invite'))
                    .setStyle(ButtonStyle.Link));
        interaction.reply({
            embeds: [embed],
            components: [row],
        });
    },
};

export default command;