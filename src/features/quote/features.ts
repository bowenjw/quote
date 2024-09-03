import {
    ChannelType,
    Events,
    Message,
    PermissionsBitField
} from 'discord.js';
import { getEmbed, getJumpButtonRow } from './message.js';
import { messageReExp } from './types.js';

export { getEmbed, getJumpButtonRow } from './message.js';

export { messageReExp } from './types.js';

export async function quoteMessage(message: Message<true>) {
    // console.log(message);
    const {
        author, client, content, guildId, guild, channelId
    } = message;
    
    // If the message is not in a guild or sent by the bot itself, return
    if (!message.inGuild() || author == client.user || author.bot) {
        return; 
    } 

    let match: RegExpExecArray | null;
    let isForum = false;
    let linkedMessage: Message<true> | undefined;

    // Iterate over matches of the messageReExp regex in the message content
    while ((match = messageReExp.exec(content)) != null) {
            
        const linkedIds = match[0].split('discord.com/channels/')[1].split('/');
        
        // If the linked guild ID doesn't match the current guild, skip to the next match
        if (linkedIds[0] != guildId) {
            continue; 
        } 

        const channel = guild.channels.cache.get(linkedIds[1]);

        // If the channel corresponding to the linked channel ID is not found, skip to the next match
        if (!channel) {
            continue; 
        } 

        // If channel is a forum channel
        if (channel.parent && channel.type == ChannelType.PublicThread &&
            channel.parent.type == ChannelType.GuildForum &&
            channel.parent.permissionsFor(guild.roles.everyone) &&
            linkedIds.length == 2
        ) {
            linkedMessage = await channel.fetchStarterMessage() || undefined;
            isForum = true;
            // If the starter message in the thread is not found, skip to the next match
            if (!linkedMessage) {
                continue; 
            }
        }
        else if (channel.type != ChannelType.GuildCategory &&
            (channel.permissionsFor(guild.roles.everyone)
                .has(PermissionsBitField.Flags.ViewChannel) ||
                channel.id == channelId)
        ) {
            const message = await channel.messages.fetch(linkedIds[2]);
            
            // If the linked message is not found, skip to the next match
            if (message.inGuild()) {
                linkedMessage = message;
            }
            else {
                continue; 
            }
        }

        if (!linkedMessage) {
            continue; 
        }
        
        const embeds = await getEmbed(linkedMessage);
        const buttonRow = getJumpButtonRow(linkedMessage.url, linkedMessage.guild.preferredLocale, isForum);
        // console.log(embeds);
        await message
            .reply({
                embeds: embeds,
                components: [buttonRow],
                allowedMentions: { repliedUser: false }
            })
            .catch(e => client.emit(Events.Error, e));
    }
}