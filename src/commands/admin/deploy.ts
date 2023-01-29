import { SlashCommandBuilder } from 'discord.js';
import { ChatInputCommand } from '../../interfaces';

const command: ChatInputCommand = {
    options: new SlashCommandBuilder()
        .setName('deploy')
        .setDescription('depolies commands'),
    global: false,
    async execute(client, interaction) {
        client.deploy().then(() => interaction.reply({ content:'Commands deployed', ephemeral:true }));
    },
};
export default command;