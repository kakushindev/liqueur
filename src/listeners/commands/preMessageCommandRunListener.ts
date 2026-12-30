import { ArgumentStream, Parser } from "@sapphire/lexure";
import { Result } from "@sapphire/result";
import type { proto } from "baileys";

import { Events } from "../../constants/EventEnums.js";
import type { Command } from "../../stores/Command.js";
import type { ListenerOptions } from "../../stores/Listener.js";
import { Listener } from "../../stores/Listener.js";

export class preMessageCommandRun extends Listener {
    public constructor(context: Listener.LoaderContext, options: ListenerOptions) {
        super(context, {
            ...options,
            event: Events.PreMessageCommandRun
        });
    }

    public async run({
        msg,
        command,
        rawArgs
    }: {
        msg: proto.IWebMessageInfo;
        command: Command;
        rawArgs: string[];
    }): Promise<any> {
        const parser = new Parser(command.strategy);
        const stream = new ArgumentStream(parser.run(command.lexer.run(rawArgs.slice(1).join(" "))));
        const payload = { msg, command, rawArgs };

        const globalResult = await this.container.stores.get("preconditions").messageRun(msg, stream, command, payload);
        if (globalResult.isErr()) {
            this.container.client.emit(Events.MessageCommandDenied, globalResult.unwrapErr(), payload);
            return;
        }

        const localResult = await payload.command.preconditions.messageRun(msg, stream, command, payload);
        if (localResult.isErr()) {
            this.container.client.emit(Events.MessageCommandDenied, localResult.unwrapErr(), payload);
            return;
        }

        const result = await Result.fromAsync(() => command.messageRun!(msg, stream));
        if (result.isOk()) {
            this.container.client.emit(Events.MessageCommandAccepted, payload);
        } else {
            this.container.client.emit(Events.MessageCommandError, result.unwrapErr(), payload);
        }
    }
}
