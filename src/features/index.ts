import { Collection, GuildBasedChannel, Message, Snowflake } from "discord.js";
import { messageReExp } from "../types.js";

/**
 *
 * @param message
 */
export async function getLinkedMessages(message:Message) {
    
    let match: RegExpExecArray | null;
    const linkedMessages = new Collection<Snowflake, Message>();
    const {client, content} = message

    while ((match = messageReExp.exec(content)) != null) {
        
        const [guildId, channelId, messageId] = match[0].split('discord.com/channels/')[1].split('/');
        
        if (guildId === undefined || channelId == undefined) return

        let guild = client.guilds.cache.get(guildId)
        if (guild === undefined)
            guild = await client.guilds.fetch(guildId)

        let channel: GuildBasedChannel | undefined | null = guild.channels.cache.get(channelId)
        if(channel === undefined) {
            channel = await guild.channels.fetch(channelId);
        }
        let message: Message<true> | undefined = undefined;
        if (channel === undefined || channel === null)
            return
        // check for Forum Channels
        else if(messageId == undefined && channel.isThread()) {
            message = await channel.fetchStarterMessage() ?? undefined;
        }
        // hands all other sendable channels
        else if ( channel.isSendable()) {
            message = channel.messages.cache.get(messageId)
            if (message === undefined)
                message = await channel.messages.fetch(messageId)
        }
            
        if(message === undefined)
            return
        // console.log(message)
        linkedMessages.set(messageId, message);
    }
    return linkedMessages
}