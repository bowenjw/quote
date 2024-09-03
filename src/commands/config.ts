import {
    ChannelType,
    SlashCommandChannelOption,
    SlashCommandSubcommandBuilder
} from 'discord.js';
import { ChatInputCommand } from '../Classes/index.js';
import { OperationModes } from '../Classes/Settings/types.js';

const channelOption = new SlashCommandChannelOption()
    .setName('channel')
    .addChannelTypes(ChannelType.GuildText,
        ChannelType.GuildVoice,
        ChannelType.GuildCategory,
        ChannelType.GuildAnnouncement,
        ChannelType.GuildStageVoice,
        ChannelType.GuildForum,
        ChannelType.GuildMedia)
    .setRequired(true);

const outCommand = new SlashCommandSubcommandBuilder()
    .setName('out')
    .addChannelOption(channelOption);

const inCommand = new SlashCommandSubcommandBuilder()
    .setName('in')
    .addChannelOption(channelOption);

export default new ChatInputCommand()
    .setBuilder((builder) => builder
        .setName('config')
        .setDescription('Command to help configure the bot')
        .addSubcommandGroup((subcommandGroup) => subcommandGroup
            .setName('allow')
            .setDescription('allow quotes in or out')
            .addSubcommand(outCommand
                .setDescription('Allow quote to be used from selected channel')
            )
            .addSubcommand(inCommand
                .setDescription('Allow quote to be used sent to selected channel')
            )
        )
        .addSubcommandGroup((subcommandGroup) => subcommandGroup
            .setName('block')
            .setDescription('allow quotes in or out')
            .addSubcommand(outCommand
                .setDescription('Allow quote to be used from selected channel')
            )
            .addSubcommand(inCommand
                .setDescription('Allow quote to be used sent to selected channel')
            )
        )
        .addSubcommand((subcommand) => subcommand
            .setName('mode')
            .setDescription('Set the Operating mode of quote')
            .addNumberOption(option => option
                .setName('mode')
                .setDescription('Use the /help command for more information on modes')
                .addChoices(
                    { name: 'Default', value: OperationModes.Default },
                    { name: 'Allow', value: OperationModes.Allow },
                    { name: 'Block', value: OperationModes.Block }
                )
                .setRequired(true)
            ))
        .addSubcommand((subcommand) => subcommand
            .setName('list')));