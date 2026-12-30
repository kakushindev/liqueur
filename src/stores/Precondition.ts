import type { ArgumentStream } from "@sapphire/lexure";
import type { LoaderPieceContext, PieceOptions } from "@sapphire/pieces";
import { Piece } from "@sapphire/pieces";
import { Result } from "@sapphire/result";
import type { Awaitable } from "@sapphire/utilities";
import type { proto } from "@whiskeysockets/baileys";

import { PreconditionError } from "../lib/errors/PreconditionError.js";
import type { UserError } from "../lib/errors/UserError.js";
import type { Command } from "./Command.js";

export class Precondition extends Piece {
    public readonly position: number | null;

    public constructor(context: LoaderPieceContext<"preconditions">, options: PreconditionOptions) {
        super(context, options);
        this.position = options.position ?? null;
    }

    public messageRun?(
        data: proto.IWebMessageInfo,
        args: ArgumentStream,
        command: Command,
        context?: PreconditionContext
    ): Awaitable<Result<unknown, UserError>>;

    public error(options: Omit<PreconditionError.Options, "precondition"> = {}): Awaitable<Result<unknown, UserError>> {
        return Result.err(new PreconditionError({ precondition: this, ...options }));
    }

    public ok(): Awaitable<Result<unknown, UserError>> {
        return Result.ok();
    }
}

export interface PreconditionOptions extends PieceOptions {
    position?: number;
}

export interface PreconditionContext extends Record<PropertyKey, unknown> {
    external?: boolean;
}

export interface Preconditions {
    Enabled: never;
}

export type PreconditionKeys = keyof Preconditions;
export type SimplePreconditionKeys = {
    [K in PreconditionKeys]: Preconditions[K] extends never ? K : never;
}[PreconditionKeys];
