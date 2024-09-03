import { model, Schema } from 'mongoose';
import { GuildModalType, IGuild } from './types.js';

const guildSchema = new Schema<
    IGuild,
    GuildModalType
    // object, // methods
    // object, // query helpers
    // object, // virtuals
    // object, // statics
    // DefaultSchemaOptions, // schema options
    // IGuild, // doctype
    // GuildHydratedDocument // THydratedDocumentType
>({
    guildId: {
        type: String,
        required: true,
        unique: true,
        immutable: true
    },
    name: {
        type: String,
        required: true
    },
    mode: {
        type: Number,
        default: 0
    },
    color: { type: String }
});

export const guildSettings = model<IGuild, GuildModalType>('Guild', guildSchema);


guildSettings.create();