import {
    ColorResolvable, Colors, Guild, HexColorString
} from 'discord.js';
import { quoteBlue } from '../../features/quote/types.js';
import { Client } from '../Client/index.js';
import {
    GuildHydratedDocument,
    IGuild, OperationModes
} from './types.js';

export class Settings implements IGuild {

    private _guild: Guild;

    get guild() {
        return this._guild;
    }
    get guildId() {
        return this._guild.id;
    }

    private _mode: OperationModes = 0;

    get mode() {
        return this._mode;
    }

    private _color: ColorResolvable = quoteBlue;

    get color() {
        return  this._color;
    }

    get name() {
        return this.guild.name;
    }

    get client() {
        return this._guild.client;
    }

    async fetch() {
        await this._guild.fetch();
        return this;
    }

    private document: GuildHydratedDocument;

    constructor(client:Client, settings:GuildHydratedDocument) {
        const guild: Guild | Promise<Guild> | undefined = client.guilds.cache.get(settings.guildId);
        if (guild instanceof Guild) {
            this._guild = guild;
        }
        else {
            client.guilds.fetch(settings.guildId).then((g) => this._guild = g);
        }
        this._mode = settings.mode | 0;

    }

    public async setColor(color: HexColorString | keyof typeof Colors | 'Random') {
        this._color = color;
        this.document.updateOne({ color: color });
        return this;
    }

    public async setMode(mode: keyof typeof OperationModes) {
        this._mode = OperationModes[mode];
        await this.document.updateOne({ mode: this._mode });
        return this;
    }
}