import { ApplicationCommandType, ContextMenuCommandInteraction } from "discord.js";
import { ContextMenuCommand } from "../../Client";
import { localization, t } from "../../i18n";
import { amputator } from "../../util/amputator";

export const ns = 'amp';
export default new ContextMenuCommand()
    .setGlobal(true)
    .setBuilder(builder =>
        builder
            .setName(t({ key: 'command-name', ns}))
            .setNameLocalizations(localization('command-name', ns))
            .setDMPermission(true)
            .setType(ApplicationCommandType.Message))
    .setExecute(iHatThis)

async function iHatThis(interaction: ContextMenuCommandInteraction) {
    if(interaction.isMessageContextMenuCommand()) return amputator(interaction);
    throw Error('command error this should never run')
}