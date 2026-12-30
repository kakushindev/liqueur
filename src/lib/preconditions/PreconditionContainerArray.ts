import { Collection } from "@discordjs/collection";
import type { ArgumentStream } from "@sapphire/lexure";
import type { proto } from "@whiskeysockets/baileys";

import type { Command } from "../../stores/Command.js";
import type { PreconditionContext, PreconditionKeys, SimplePreconditionKeys } from "../../stores/Precondition.js";
import type { IPreconditionCondition } from "./conditions/IPreconditionCondition.js";
import { PreconditionConditionAnd } from "./conditions/PreconditionConditionAnd.js";
import { PreconditionConditionOr } from "./conditions/PreconditionConditionOr.js";
import type { IPreconditionContainer, PreconditionContainerReturn } from "./IPreconditionContainer.js";
import type {
    PreconditionSingleResolvable,
    PreconditionSingleResolvableDetails,
    SimplePreconditionSingleResolvableDetails
} from "./PreconditionContainerSingle.js";
import { PreconditionContainerSingle } from "./PreconditionContainerSingle.js";

export enum PreconditionRunMode {
    Sequential = 0,
    Parallel = 1
}

export enum PreconditionRunCondition {
    And = 0,
    Or = 1
}

export interface PreconditionArrayResolvableDetails {
    entries: readonly PreconditionEntryResolvable[];
    mode: PreconditionRunMode;
}

export type PreconditionArrayResolvable = PreconditionArrayResolvableDetails | readonly PreconditionEntryResolvable[];

export type PreconditionEntryResolvable = PreconditionArrayResolvable | PreconditionSingleResolvable;

function isSingle(entry: PreconditionEntryResolvable): entry is PreconditionSingleResolvable {
    return typeof entry === "string" || Reflect.has(entry, "name");
}

export class PreconditionContainerArray implements IPreconditionContainer {
    public readonly mode: PreconditionRunMode;

    public readonly entries: IPreconditionContainer[];

    public readonly runCondition: PreconditionRunCondition;

    public static readonly conditions = new Collection<PreconditionRunCondition, IPreconditionCondition>([
        [PreconditionRunCondition.And, PreconditionConditionAnd],
        [PreconditionRunCondition.Or, PreconditionConditionOr]
    ]);

    public constructor(data: PreconditionArrayResolvable = [], parent: PreconditionContainerArray | null = null) {
        this.entries = [];
        this.runCondition =
            parent?.runCondition === PreconditionRunCondition.And
                ? PreconditionRunCondition.Or
                : PreconditionRunCondition.And;

        if (Array.isArray(data)) {
            const casted = data as readonly PreconditionEntryResolvable[];

            this.mode = parent?.mode ?? PreconditionRunMode.Sequential;
            this.parse(casted);
        } else {
            const casted = data as PreconditionArrayResolvableDetails;

            this.mode = casted.mode;
            this.parse(casted.entries);
        }
    }

    public add(entry: IPreconditionContainer): this {
        this.entries.push(entry);
        return this;
    }

    public append(
        keyOrEntries: PreconditionContainerArray | SimplePreconditionKeys | SimplePreconditionSingleResolvableDetails
    ): this;
    public append<K extends PreconditionKeys>(entry: PreconditionSingleResolvableDetails<K>): this;
    public append(entry: PreconditionContainerArray | PreconditionSingleResolvable): this {
        this.entries.push(entry instanceof PreconditionContainerArray ? entry : new PreconditionContainerSingle(entry));
        return this;
    }

    public messageRun(
        data: proto.IWebMessageInfo,
        args: ArgumentStream,
        command: Command,
        context?: PreconditionContext | undefined
    ): PreconditionContainerReturn {
        return this.mode === PreconditionRunMode.Sequential
            ? this.condition.messageSequential(data, args, command, this.entries, context)
            : this.condition.messageParallel(data, args, command, this.entries, context);
    }

    protected parse(entries: Iterable<PreconditionEntryResolvable>): this {
        for (const entry of entries) {
            this.add(
                isSingle(entry) ? new PreconditionContainerSingle(entry) : new PreconditionContainerArray(entry, this)
            );
        }

        return this;
    }

    protected get condition(): IPreconditionCondition {
        return PreconditionContainerArray.conditions.get(this.runCondition)!;
    }
}
