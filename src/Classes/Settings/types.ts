import { ColorResolvable, Snowflake } from 'discord.js';
import { HydratedDocument, Model } from 'mongoose';

export enum OperationModes {
    // Only cross post between public channels
    Default = 0,
    // Allow all message between changes regardless of visibility
    Allow = 1,
    // Block all inter Channel quotes
    Block = 2
}

export interface IGuild {
    guildId: Snowflake
    name: string
    mode: number
    color: ColorResolvable
}

export type GuildHydratedDocument = HydratedDocument<IGuild>;

export type GuildModalType = Model<
    IGuild,
    object,
    object,
    object,
    GuildHydratedDocument // THydratedDocumentType
>;