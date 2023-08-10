export { amputatorBot, hyperlink } from './amputatorbot';
export type { AmputatorResponse, AmputatorResponseError, AmputatorSubResponse } from './amputatorbot';

import { ApplicationCommandType, ChatInputCommandInteraction, MessageContextMenuCommandInteraction } from 'discord.js';
import { amputatorBot, hyperlink } from './amputatorbot';

export async function amputator(interaction:ChatInputCommandInteraction | MessageContextMenuCommandInteraction) {
    let match: RegExpExecArray | null;
    const links: string[] = [];
    switch (interaction.commandType) {
    // Message Contex Menu
    case ApplicationCommandType.Message:
        while ((match = hyperlink.exec(interaction.targetMessage.content)) != null) {
            links.push(match[0]);
        }
        if (links.length <= 0) {
            return interaction.reply({
                content:'No Links Found',
                ephemeral:true,
            });
        }
        break;
        // Chat Command
    case ApplicationCommandType.ChatInput:
        links[0] = interaction.options.getString('link', true);
        if (!hyperlink.test(links[0])) {
            return interaction.reply({
                content: 'Please provide a link starting with `https://`',
                ephemeral: true,
            });
        }
        break;
    default:
        break;
    }
    return interaction.reply({
        content: `${await amputatorBot(links)}`,
        ephemeral: !interaction.isMessageContextMenuCommand(),
    });
}