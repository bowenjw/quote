import { HexColorString } from 'discord.js';

export const quoteBlue:HexColorString = '#1895c0';

// Regular expression to match Discord message URLs
export const messageReExp = /(https:\/\/)?[-a-zA-Z0-9@:%._\+~#=]{0,256}\.?discord\.com\/channels\/[0-9]{0,22}\/[0-9]{0,22}(\/[0-9]{0,22})?$/gim;

// Regular expression to match Tenor GIF URLs
export const tenorReExp = /(https:\/\/)?[-a-zA-Z0-9@:%._\+~#=]{0,256}\.?tenor\.com\/view\/.{8,256}/gim;

export const validAttachmentTypes = [ 'image/png', 'image/jpeg', 'image/gif' ];