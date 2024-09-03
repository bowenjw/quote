import {
    GatewayIntentBits as Intents,
    Locale,
    Options, Partials
} from 'discord.js';
import { Client, i18n } from './Classes/index.js';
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
        MessageManager: {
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
    // replyMessageOnError: 'message on command error',
    splitCustomIDOn: '_',
    useDefaultInteractionEvent: false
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


export const localize = new i18n()
    .setGlobalResource('./locales')
    .setLocale('./locales/en-US', Locale.EnglishUS)
    .setFallbackLocale(Locale.EnglishUS);