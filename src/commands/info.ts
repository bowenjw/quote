import { ActionRowBuilder, ButtonBuilder, ButtonStyle, EmbedBuilder, MessageActionRowComponentBuilder, SlashCommandBuilder } from 'discord.js';
import { ChatInputCommand } from '../interfaces';

// Example slash command

const command: ChatInputCommand = {
    options: new SlashCommandBuilder()
        .setName('info')
        .setDescription('Get Info about quotey')
        .setDMPermission(true),
    global: true,
    execute: async (client, interaction) => {
        const embed = new EmbedBuilder()
                .setTitle(`${client.user?.username}`)
                .setDescription('Quotey is message quote bot that allows you to share messages across servers')
                .setFields(
                    { name:'Programming Language', value:`Node.Js ${process.version}`, inline:true },
                )
                .setColor(client.config.colors.bot),
            row = new ActionRowBuilder<MessageActionRowComponentBuilder>()
                .addComponents(new ButtonBuilder()
                    .setURL('discord://discord.gg/eUyqPG7GcV')
                    .setLabel('Support Server')
                    .setStyle(ButtonStyle.Link))
                .addComponents(new ButtonBuilder()
                    .setURL('discord://discord.com/api/oauth2/authorize?client_id=1065105541313077458&permissions=412317191168&scope=bot')
                    .setLabel('Invite Me!')
                    .setStyle(ButtonStyle.Link));
        interaction.reply({
            embeds: [embed],
            components: [row],
        });
    },
};

export default command;