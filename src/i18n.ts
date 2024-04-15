import { Locale } from 'discord.js';
import { i18n } from './Classes/index.js';

export const localize = new i18n()
    .setLocale('./locales/en-US', Locale.EnglishUS)
    .setFallbackLocale(Locale.EnglishUS)
    .setGlobalResource('./locales');