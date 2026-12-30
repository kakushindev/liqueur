import { EventEmitter } from "node:events";

import type { PieceOptions } from "@sapphire/pieces";
import { Piece } from "@sapphire/pieces";
import { Result } from "@sapphire/result";

import { ListenerEvents } from "../constants/EventEnums.js";

/**
 * The minimal emitter shape a {@link Listener} can attach to. Both Node.js' `EventEmitter`
 * and Baileys' `sock.ev` satisfy it.
 */
export interface ListenerEmitter {
    on(event: string | symbol, listener: (...args: unknown[]) => void): unknown;
    off(event: string | symbol, listener: (...args: unknown[]) => void): unknown;
}

export abstract class Listener<Options extends ListenerOptions = ListenerOptions> extends Piece<Options, "listeners"> {
    /** The emitter this listener is currently attached to, if any. */
    public emitter: ListenerEmitter | null = null;
    public readonly event: string | symbol;
    public readonly once: boolean;
    readonly #listener: (...args: unknown[]) => Promise<void>;

    public constructor(context: Listener.LoaderContext, options: Options = {} as Options) {
        super(context, options);
        this.event = options.event ?? this.name;
        this.once = options.once ?? false;
        this.#listener = this.once ? this.#runOnce.bind(this) : this.#run.bind(this);
    }

    public override onLoad(): unknown {
        this.#attach();
        return super.onLoad();
    }

    public override onUnload(): unknown {
        this.#detach();
        return super.onUnload();
    }

    /**
     * Re-resolves the emitter and moves the listener to it. Called by `FrameworkClient#login`
     * so listeners bound to `"baileysEmitter"` follow the new socket after a reconnection.
     */
    public rebind(): void {
        this.#detach();
        this.#attach();
    }

    public abstract run(...args: unknown[]): unknown;

    #resolveEmitter(): ListenerEmitter | null {
        const { emitter } = this.options;
        if (emitter === undefined) return this.container.client;
        if (typeof emitter === "string") {
            return (Reflect.get(this.container.client, emitter) as ListenerEmitter | undefined) ?? null;
        }
        return emitter;
    }

    #attach(): void {
        const emitter = this.#resolveEmitter();
        if (emitter === null) {
            this.container.client.logger.warn(
                `Listener "${this.name}" has no emitter "${String(this.options.emitter)}" to attach to.`
            );
            return;
        }

        if (emitter instanceof EventEmitter) {
            const maxListeners = emitter.getMaxListeners();
            if (maxListeners !== 0) emitter.setMaxListeners(maxListeners + 1);
        }

        // Baileys' emitter has no `once`, so one-time listeners detach themselves on the first call.
        emitter.on(this.event, this.#listener);
        this.emitter = emitter;
    }

    #detach(): void {
        const { emitter } = this;
        if (emitter === null) return;

        if (emitter instanceof EventEmitter) {
            const maxListeners = emitter.getMaxListeners();
            if (maxListeners !== 0) emitter.setMaxListeners(maxListeners - 1);
        }

        emitter.off(this.event, this.#listener);
        this.emitter = null;
    }

    async #run(...args: unknown[]): Promise<void> {
        const result = await Result.fromAsync(() => this.run(...args));
        if (result.isOk()) return;

        const error = result.unwrapErr();
        const { client } = this.container;
        if (client.listenerCount(ListenerEvents.ListenerError) > 0) {
            client.emit(ListenerEvents.ListenerError, error, { piece: this });
        } else {
            client.logger.error({ err: error }, `Listener "${this.name}" threw an error.`);
        }
    }

    async #runOnce(...args: unknown[]): Promise<void> {
        this.#detach();
        await this.#run(...args);
        await this.unload();
    }
}

export interface ListenerOptions extends PieceOptions {
    /**
     * The emitter to listen to. A string is resolved as a property of the `FrameworkClient`,
     * use `"baileysEmitter"` for Baileys' socket events. Defaults to the `FrameworkClient` itself.
     */
    readonly emitter?: ListenerEmitter | string;
    /** The event name. Defaults to the piece name. */
    readonly event?: string | symbol;
    /** Whether the listener runs only once and unloads afterwards. */
    readonly once?: boolean;
}

export interface ListenerErrorPayload {
    piece: Listener;
}

export declare namespace Listener {
    type Options = ListenerOptions;
    type LoaderContext = Piece.LoaderContext<"listeners">;
}
