import { GatewayIntentBits as Intents, Locale, Partials } from 'discord.js';
import { config } from 'dotenv';
import { join } from 'path';
import { Client } from './Client';
import { init } from './i18n';

// Load .env file contents
config();

// Load locales
init(join(__dirname, '../locales'), { fallback: Locale.EnglishUS, hasGlobal: true });

// Initialization (specify intents and partials)
const client = new Client({
    intents: [
        Intents.Guilds,
        Intents.GuildMessages,
        Intents.MessageContent,
    ],
    partials: [
        Partials.Message,
        Partials.User,
    ],
    receiveMessageComponents: true,
    receiveModals: true,
    receiveAutocomplete: true,
    replyOnError: true,
    splitCustomID: true,
    splitCustomIDOn: '_',
    useGuildCommands: false,
});

(async function start() {
    await client.init({
        eventPath: join(__dirname, 'events'),
        commandPath: join(__dirname, 'commands', 'chat', 'builders'),
		contextMenuPath: join(__dirname, 'commands', 'context_menus')
        // buttonPath: join(__dirname, 'interactions', 'buttons'),
        // selectMenuPath: join(__dirname, 'interactions', 'select_menus'),
        // modalPath: join(__dirname, 'interactions', 'modals'),
    });

    await client.login(process.env.TOKEN);

    // Skip if no-deployment flag is set, else deploys commands
    if (!process.argv.includes('--no-deployment')) {
        await client.deploy(process.env.GUILDID);
    }
})();