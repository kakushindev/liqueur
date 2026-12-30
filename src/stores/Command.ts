import type { ArgumentStream, IUnorderedStrategy } from "@sapphire/lexure";
import { Lexer } from "@sapphire/lexure";
import type { AliasPieceOptions, LoaderPieceContext } from "@sapphire/pieces";
import { AliasPiece } from "@sapphire/pieces";
import type { Awaitable } from "@sapphire/utilities";
import type { WAMessage } from "baileys";

import type { FlagStrategyOptions } from "../lib/FlagUnorderedStrategy.js";
import { FlagUnorderedStrategy } from "../lib/FlagUnorderedStrategy.js";
import type { PreconditionEntryResolvable } from "../lib/preconditions/PreconditionContainerArray.js";
import { PreconditionContainerArray } from "../lib/preconditions/PreconditionContainerArray.js";
import type { MessageCommandContext } from "../lib/types/Payloads.js";

export class Command extends AliasPiece<CommandOptions> {
    public lexer: Lexer;
    public fullCategory = this.location.directories;
    public strategy: IUnorderedStrategy;
    public preconditions: PreconditionContainerArray;

    public get category(): string | null {
        return this.fullCategory.length > 0 ? this.fullCategory[0] : null;
    }

    public get subCategory(): string | null {
        return this.fullCategory.length > 1 ? this.fullCategory[1] : null;
    }

    public get parentCategory(): string | null {
        return this.fullCategory.length > 1 ? this.fullCategory[this.fullCategory.length - 1] : null;
    }

    public constructor(context: LoaderPieceContext<"commands">, options: CommandOptions) {
        super(context, options);

        this.lexer = new Lexer({
            quotes: options.quotes ?? [
                ['"', '"'], // Double quotes
                ["“", "”"], // Fancy quotes (on iOS)
                ["「", "」"], // Corner brackets (CJK)
                ["«", "»"] // French quotes (guillemets)
            ]
        });

        this.strategy = new FlagUnorderedStrategy(options);
        this.preconditions = new PreconditionContainerArray(options.preconditions);
    }

    public messageRun?(message: WAMessage, args: ArgumentStream, context: MessageCommandContext): Awaitable<unknown>;
}

export interface CommandOptions extends AliasPieceOptions, FlagStrategyOptions {
    quotes?: [string, string][];
    preconditions?: PreconditionEntryResolvable[];
    description: string;
    usage?: string;
}
