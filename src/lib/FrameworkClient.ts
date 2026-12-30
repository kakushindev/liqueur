import { EventEmitter } from "node:events";

import { container } from "@sapphire/pieces";
import type { Awaitable } from "@sapphire/utilities";
import type { BaileysEventEmitter, WAMessage, WASocket } from "baileys";
import type { Logger } from "pino";

import { possibleMessageCommandRun } from "../listeners/commands/possibleMessageCommandListener.js";
import { preMessageCommandRun } from "../listeners/commands/preMessageCommandRunListener.js";
import { ConnectionUpdateQR } from "../listeners/connectionUpdateQRListener.js";
import { MessagesUpsert } from "../listeners/messagesUpsertListener.js";
import { CommandStore } from "../stores/CommandStore.js";
import { ListenerStore } from "../stores/ListenerStore.js";
import { PreconditionStore } from "../stores/PreconditionStore.js";
import type { LoggerOptions } from "../utils/Logger.js";
import { createLogger } from "../utils/Logger.js";

export class FrameworkClient extends EventEmitter {
    public readonly stores = container.stores;
    public readonly logger: Logger;
    /** The current Baileys socket, set by {@link FrameworkClient.login}. */
    public socket: WASocket | undefined;
    /** The current socket's event emitter; listeners with `emitter: "baileysEmitter"` attach to it. */
    public baileysEmitter: BaileysEventEmitter | undefined;
    #loading: Promise<void> | undefined;

    public constructor(public readonly options: FrameworkClientOptions) {
        super();
        container.client = this;

        if (options.logger) {
            this.logger = options.logger;
        } else if (options.loggerOptions) {
            this.logger = createLogger(options.loggerOptions);
        } else {
            throw new Error("FrameworkClient#loggerOptions must be passed if FrameworkClient#logger is undefined.");
        }

        const listeners = new ListenerStore();
        this.stores.register(listeners).register(new CommandStore()).register(new PreconditionStore());
        void listeners.loadPiece({ name: "CoreMessagesUpsert", piece: MessagesUpsert });
        void listeners.loadPiece({ name: "CorePossibleMessageCommand", piece: possibleMessageCommandRun });
        void listeners.loadPiece({ name: "CorePreMessageCommandRun", piece: preMessageCommandRun });
        if (options.printQRInTerminal) {
            void listeners.loadPiece({ name: "CoreConnectionUpdateQR", piece: ConnectionUpdateQR });
        }
        this.stores.registerPath(options.baseUserDirectory);
    }

    /**
     * Creates a socket with `options.makeWASocket`. The first call loads every store; later calls
     * (e.g. reconnecting after `connection.update` reports `close`) only move listeners to the new socket.
     */
    public async login(): Promise<WASocket> {
        const socket = await this.options.makeWASocket();
        this.socket = socket;
        this.baileysEmitter = socket.ev;

        if (this.#loading) {
            await this.#loading;
            for (const listener of this.stores.get("listeners").values()) listener.rebind();
        } else {
            this.#loading = Promise.all([...this.stores.values()].map(store => store.loadAll())).then(() => undefined);
            await this.#loading;
        }

        return socket;
    }
}

declare module "@sapphire/pieces" {
    interface Container {
        client: FrameworkClient;
    }

    interface StoreRegistryEntries {
        commands: CommandStore;
        listeners: ListenerStore;
        preconditions: PreconditionStore;
    }
}

export interface FrameworkClientOptions {
    /** The directory containing the `commands`, `listeners` and `preconditions` folders. */
    baseUserDirectory?: string;
    /**
     * Returns the prefix, or prefixes, for a message. When several match, the longest wins.
     * Return `null` to ignore the message.
     */
    fetchPrefix: (message: WAMessage) => Awaitable<string | readonly string[] | null>;
    /** Creates the Baileys socket. Called on every {@link FrameworkClient.login}. */
    makeWASocket: () => Awaitable<WASocket>;
    logger?: Logger;
    /** Used to create a logger when `logger` is not given. */
    loggerOptions?: LoggerOptions;
    /** Whether messages sent by the bot's own account can run commands. */
    allowSelfCommand?: boolean;
    /** Whether command names are matched case-insensitively. Command names and aliases must be lowercase. */
    caseInsensitiveCommands?: boolean;
    /**
     * Whether pairing QR codes are printed to the terminal. Baileys 7 removed its own
     * `printQRInTerminal` socket option.
     */
    printQRInTerminal?: boolean;
}
