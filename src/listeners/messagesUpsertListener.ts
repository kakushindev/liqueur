import type { BaileysEventMap, WAMessage } from "baileys";

import { Events } from "../constants/EventEnums.js";
import type { PossibleMessageCommandPayload } from "../lib/types/Payloads.js";
import type { ListenerOptions } from "../stores/Listener.js";
import { Listener } from "../stores/Listener.js";
import { getMessageText } from "../utils/getMessageText.js";

export class MessagesUpsert extends Listener {
    public constructor(context: Listener.LoaderContext, options: ListenerOptions) {
        super(context, {
            ...options,
            event: "messages.upsert",
            emitter: "baileysEmitter"
        });
    }

    public async run({ messages, type }: BaileysEventMap["messages.upsert"]): Promise<void> {
        // "append" carries history and offline backlog; only new messages may trigger commands.
        if (type !== "notify") return;
        for (const message of messages) await this.#handle(message);
    }

    async #handle(message: WAMessage): Promise<void> {
        const { client } = this.container;
        if (message.key.fromMe && !client.options.allowSelfCommand) return;

        const text = getMessageText(message);
        if (!text) return;

        const prefixes = await client.options.fetchPrefix(message);
        if (prefixes === null) return;

        let prefix: string | undefined;
        for (const candidate of typeof prefixes === "string" ? [prefixes] : prefixes) {
            if (text.startsWith(candidate) && (prefix === undefined || candidate.length > prefix.length)) {
                prefix = candidate;
            }
        }
        if (prefix === undefined) return;

        client.emit(Events.PossibleMessageCommand, {
            message,
            prefix,
            content: text.slice(prefix.length)
        } satisfies PossibleMessageCommandPayload);
    }
}
