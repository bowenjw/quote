import { EmbedBuilder, SlashCommandBuilder } from 'discord.js';
import { ChatInputCommand } from '../../interfaces';

const command: ChatInputCommand = {
    options: new SlashCommandBuilder()
        .setName('stats')
        .setDescription('Gets the number of guilds bot is in'),
    global: false,
    async execute(client, interaction) {
        if (!client.shard) {
            interaction.reply({ content:'Not in Shard mode', ephemeral:true });
            return;
        }
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const promises:Promise<any[]>[] = [
            client.shard.fetchClientValues('guilds.cache.size'),
            client.shard.broadcastEval(c => c.guilds.cache.reduce((acc, guild) => acc + guild.memberCount, 0)),
        ];

        return Promise.all(promises)
            .then(results => {
                const totalGuilds = results[0].reduce((acc, guildCount) => acc + guildCount, 0);
                const totalMembers = results[1].reduce((acc, memberCount) => acc + memberCount, 0);
                const embed = new EmbedBuilder()
                    .setTitle('Stats')
                    .setThumbnail(client.user?.displayAvatarURL({ forceStatic:true }) || null)
                    .setColor(client.config.colors.bot)
                    .addFields(
                        { name:'Guilds', value:`${totalGuilds}`, inline:true },
                        { name:'Members', value:`${totalMembers}`, inline:true })
                    .setTimestamp();
                interaction.reply({ embeds:[embed], ephemeral:true });
            })
            .catch(console.error);
    },
};
export default command;