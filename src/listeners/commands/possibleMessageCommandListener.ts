import { Events } from "../../constants/EventEnums.js";
import type {
    MessageCommandPayload,
    PossibleMessageCommandPayload,
    UnknownMessageCommandPayload
} from "../../lib/types/Payloads.js";
import type { ListenerOptions } from "../../stores/Listener.js";
import { Listener } from "../../stores/Listener.js";

export class possibleMessageCommandRun extends Listener {
    public constructor(context: Listener.LoaderContext, options: ListenerOptions) {
        super(context, {
            ...options,
            event: Events.PossibleMessageCommand
        });
    }

    public run({ message, prefix, content }: PossibleMessageCommandPayload): void {
        const { client } = this.container;
        const match = /^(\S+)\s*/u.exec(content);
        if (!match) return;

        const commandName = match[1];
        const parameters = content.slice(match[0].length);
        const name = client.options.caseInsensitiveCommands ? commandName.toLowerCase() : commandName;
        const commands = client.stores.get("commands");
        const command = commands.get(name) ?? commands.aliases.get(name);

        if (!command) {
            client.emit(Events.UnknownMessageCommandName, {
                message,
                prefix,
                commandName,
                parameters
            } satisfies UnknownMessageCommandPayload);
            return;
        }

        const payload: MessageCommandPayload = { message, prefix, commandName, parameters, command };
        if (!command.enabled) {
            client.emit(Events.MessageCommandDisabled, payload);
            return;
        }
        if (!command.messageRun) {
            client.emit(Events.CommandDoesNotHaveMessageCommandHandler, payload);
            return;
        }

        client.emit(Events.PreMessageCommandRun, payload);
    }
}
