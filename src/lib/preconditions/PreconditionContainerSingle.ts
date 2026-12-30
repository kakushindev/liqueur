import type { ArgumentStream } from "@sapphire/lexure";
import { container } from "@sapphire/pieces";
import type { Result } from "@sapphire/result";
import { err } from "@sapphire/result";
import type { Awaitable } from "@sapphire/utilities";
import type { proto } from "@whiskeysockets/baileys";

import type { Command } from "../../stores/Command.js";
import type {
    PreconditionContext,
    PreconditionKeys,
    Preconditions,
    SimplePreconditionKeys
} from "../../stores/Precondition.js";
import { Identifiers } from "../errors/Identifiers.js";
import { UserError } from "../errors/UserError.js";
import type { IPreconditionContainer } from "./IPreconditionContainer.js";

export interface SimplePreconditionSingleResolvableDetails {
    name: SimplePreconditionKeys;
}

export interface PreconditionSingleResolvableDetails<K extends PreconditionKeys = PreconditionKeys> {
    name: K;
    context: Preconditions[K];
}

export type PreconditionSingleResolvable =
    | PreconditionSingleResolvableDetails
    | SimplePreconditionKeys
    | SimplePreconditionSingleResolvableDetails;

export class PreconditionContainerSingle implements IPreconditionContainer {
    public readonly context: Record<PropertyKey, unknown>;
    public readonly name: string;

    public constructor(data: PreconditionSingleResolvable) {
        if (typeof data === "string") {
            this.name = data;
            this.context = {};
        } else {
            this.context = Reflect.get(data, "context") ?? {};
            this.name = data.name;
        }
    }

    public messageRun(
        data: proto.IWebMessageInfo,
        args: ArgumentStream,
        command: Command,
        context?: PreconditionContext | undefined
    ): Awaitable<Result<unknown, UserError>> {
        const precondition = container.stores.get("preconditions").get(this.name);
        if (precondition) {
            return precondition.messageRun
                ? precondition.messageRun(data, args, command, { ...context, ...this.context })
                : precondition.error({
                      identifier: Identifiers.PreconditionMissingMessageHandler,
                      message: `The precondition "${precondition.name}" is missing a "messageRun" handler, but it was requested for the "${command.name}" command.`
                  });
        }
        return err(
            new UserError({
                identifier: Identifiers.PreconditionUnavailable,
                message: `The precondition "${this.name}" is not available.`
            })
        );
    }
}
