import {
    GatewayIntentBits as Intents, Options, Partials
} from 'discord.js';
import { Client } from './Classes/index.js';
import * as commands from './commands/index.js';
import * as events from './events/index.js';

// import {
//     buttons, modals, selectMenus
// } from './interactions';

// Load locales

// Initialization (specify intents and partials)
const client: Client = new Client({
    intents: [
        Intents.Guilds,
        Intents.GuildMessages,
        Intents.MessageContent
    ],
    partials: [
        Partials.Message,
        Partials.Channel
    ],
    makeCache: Options.cacheWithLimits({
        ...Options.DefaultMakeCacheSettings,
        GuildMessageManager: {
            maxSize: 1023,
            keepOverLimit: message => message.author.id === client.user.id
        },
        UserManager: {
            maxSize: 1023,
            keepOverLimit: user => user.id === client.user?.id
        }

    }),
    receiveMessageComponents: true,
    receiveModals: true,
    receiveAutocomplete: true,
    replyOnError: true,
    // replyMessageOnError: 'message on comand error',
    splitCustomIDOn: '_'
});

// Load Events
for (const event of Object.values(events)) {
    client.events.add(event);
}

// Load commands 
for (const command of Object.values(commands)) {
    client.commands.add(command);
}

// // Load buttons
// for (const button of Object.values(buttons)) {
//     client.interactions.addButton(button);
// }

// // Load modals
// for (const modal of Object.values(modals)) {
//     client.interactions.addModal(modal);
// }

// // Load selectMenus
// for (const selectMenu of Object.values(selectMenus)) {
//     client.interactions.addSelectMenu(selectMenu);
// }

// Bot logins to Discord services
client.login(process.env.TOKEN)
    .then(() => {
        // Skip if no-deployment flag is set, else deploys command
        if (!process.argv.includes('--no-deployment')) {
            client.commands.register();
        }
    });