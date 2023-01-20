import { GatewayIntentBits as Intents } from 'discord.js';
import ExtendedClient from './classes/ExtendedClient';
import { config } from 'dotenv';

// Load .env file contents
config();

// Initialization (specify intents and partials)
new ExtendedClient({
    intents: [
        Intents.Guilds,
        Intents.GuildMessages,
        Intents.MessageContent,
        Intents.GuildMembers,
    ],
}).login(process.env.TOKEN);