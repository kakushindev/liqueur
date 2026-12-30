import { ApplyOptions } from "@nezuchan/decorators";
import type { proto } from "@whiskeysockets/baileys";

import { Events } from "../../constants/EventEnums.js";
import type { ListenerOptions } from "../../stores/Listener.js";
import { Listener } from "../../stores/Listener.js";

@ApplyOptions<ListenerOptions>({
    event: Events.PossibleMessageCommand
})
export class possibleMessageCommandRun extends Listener {
    public run(msg: proto.IWebMessageInfo, content: string): any {
        const args = content.split(/ +/g);
        const commandName = args[0];
        const command = this.container.client.stores
            .get("commands")
            .find(x => x.name === commandName || x.aliases.includes(commandName));

        if (!command) {
            this.container.client.emit(Events.UnknownMessageCommandName, { msg, commandName, rawArgs: args });
            return;
        }
        if (command.enabled === false) {
            this.container.client.emit(Events.MessageCommandDisabled, { msg, commandName, rawArgs: args });
            return;
        }

        if (!command.messageRun) {
            this.container.client.emit(Events.CommandDoesNotHaveMessageCommandHandler, {
                msg,
                commandName,
                rawArgs: args
            });
            return;
        }

        return this.container.client.emit(Events.PreMessageCommandRun, { msg, command, rawArgs: args });
    }
}
