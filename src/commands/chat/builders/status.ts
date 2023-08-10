/**
 * This file exports a chat input command for getting bot statistics.
 * The command retrieves the number of guilds the bot is in and the total number of members across all guilds.
 */

import { EmbedBuilder } from 'discord.js';
import { ChatInputCommand, ExtraColor } from '../../../Client';

export default new ChatInputCommand()
    .setBuilder((builder) => builder
        .setName('stats') // Sets the name of the command to 'stats'
        .setDescription('Gets the number of guilds the bot is in')) // Sets the description of the command
    .setGlobal(false) // Specifies that the command is not a global command
    .setExecute(async (interaction) => {
        const client = interaction.client;

        if (!client.shard) {
            interaction.reply({ content: 'Not in Shard mode', ephemeral: true }); // Replies with a message if the bot is not in shard mode
            return;
        }

        const promises: Promise<any[]>[] = [
            client.shard.fetchClientValues('guilds.cache.size'), // Fetches the number of guilds in each shard
            client.shard.broadcastEval((c) => c.guilds.cache.reduce((acc, guild) => acc + guild.memberCount, 0)), // Broadcasts an evaluation to calculate the total member count across all shards
        ];

        return Promise.all(promises)
            .then((results) => {
                const totalGuilds = results[0].reduce((acc, guildCount) => acc + guildCount, 0); // Calculates the total number of guilds
                const totalMembers = results[1].reduce((acc, memberCount) => acc + memberCount, 0); // Calculates the total number of members
                const embed = new EmbedBuilder()
                    .setTitle('Stats')
                    .setThumbnail(client.user?.displayAvatarURL({ forceStatic: true }) || null) // Sets the thumbnail as the bot's avatar URL
                    .setColor(ExtraColor.bot) // Sets the color of the embed
                    .addFields(
                        { name: 'Guilds', value: `${totalGuilds}`, inline: true }, // Adds a field for the total number of guilds
                        { name: 'Members', value: `${totalMembers}`, inline: true } // Adds a field for the total number of members
                    )
                    .setTimestamp();

                interaction.reply({ embeds: [embed], ephemeral: true }); // Sends a reply with the embed containing the statistics
            })
            .catch(console.error);
    });