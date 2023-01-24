import { Events, Message, PermissionsBitField } from 'discord.js';
import { getMessage, jumbButton, messageEmbed, messageReExp } from '../features/message';
import { Event } from '../interfaces';

// eslint-disable-next-line no-useless-escape


const event: Event = {
    name: Events.MessageCreate,
    once: false,
    execute: async (client, message: Message) => {
        if (!message.inGuild() || message.author == client.user) { return; }
        let match: RegExpExecArray | null;

        while ((match = messageReExp.exec(message.content)) != null) {
            const linkedMessageIds = match[0].split('discord.com/channels/')[1].split('/');

            if (linkedMessageIds[0] != message.guildId) { continue; }

            const linkedMessage = await getMessage(client, linkedMessageIds).catch((e) => console.error(e));

            if (linkedMessage != undefined &&
                (linkedMessage.channel.permissionsFor(linkedMessage.guild.roles.everyone).has(PermissionsBitField.Flags.ViewChannel) ||
                linkedMessage.channel == message.channel)) {

                await message.reply({
                    embeds: await messageEmbed(client, linkedMessage),
                    components: [jumbButton(linkedMessage)],
                    allowedMentions: { repliedUser:false },
                }).catch(console.log);
            }
        }
    },
};

export default event;