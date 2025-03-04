import { Events } from 'discord.js';
import { Client, Event } from '../../Classes/index.js';

export default new Event()
    .setName(Events.ClientReady)
    .setOnce(true)
    .setExecute((client:Client) => {
        console.log(`\nReady! Logged in as ${client.user?.tag} (${client.user?.id})\n`);
    });