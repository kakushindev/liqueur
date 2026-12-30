import { ArgumentStream, Parser } from "@sapphire/lexure";
import { Result } from "@sapphire/result";

import { Events } from "../../constants/EventEnums.js";
import type {
    MessageCommandFinishPayload,
    MessageCommandPayload,
    MessageCommandRunPayload,
    MessageCommandSuccessPayload
} from "../../lib/types/Payloads.js";
import type { ListenerOptions } from "../../stores/Listener.js";
import { Listener } from "../../stores/Listener.js";

export class preMessageCommandRun extends Listener {
    public constructor(context: Listener.LoaderContext, options: ListenerOptions) {
        super(context, {
            ...options,
            event: Events.PreMessageCommandRun
        });
    }

    public async run(payload: MessageCommandPayload): Promise<void> {
        const { client, stores } = this.container;
        const { message, command, prefix, commandName, parameters } = payload;
        const args = new ArgumentStream(new Parser(command.strategy).run(command.lexer.run(parameters)));
        const runPayload: MessageCommandRunPayload = { ...payload, args };

        const globalResult = await stores.get("preconditions").messageRun(message, args, command, runPayload);
        if (globalResult.isErr()) {
            client.emit(Events.MessageCommandDenied, globalResult.unwrapErr(), runPayload);
            return;
        }

        const localResult = await command.preconditions.messageRun(message, args, command, runPayload);
        if (localResult.isErr()) {
            client.emit(Events.MessageCommandDenied, localResult.unwrapErr(), runPayload);
            return;
        }

        // Preconditions may have consumed arguments; the command always starts from the beginning.
        args.reset();
        client.emit(Events.MessageCommandAccepted, runPayload);

        const start = performance.now();
        const result = await Result.fromAsync(() => command.messageRun!(message, args, { prefix, commandName }));
        const duration = performance.now() - start;

        if (result.isOk()) {
            client.emit(Events.MessageCommandSuccess, {
                ...runPayload,
                result: result.unwrap()
            } satisfies MessageCommandSuccessPayload);
        } else {
            client.emit(Events.MessageCommandError, result.unwrapErr(), runPayload);
        }

        client.emit(Events.MessageCommandFinish, {
            ...runPayload,
            success: result.isOk(),
            duration
        } satisfies MessageCommandFinishPayload);
    }
}
