import type { ArgumentStream } from "@sapphire/lexure";
import type { WAMessage } from "baileys";

import type { Command } from "../../../stores/Command.js";
import type { PreconditionContext } from "../../../stores/Precondition.js";
import type { IPreconditionContainer, PreconditionContainerReturn } from "../IPreconditionContainer.js";

export interface IPreconditionCondition {
    messageSequential: (
        data: WAMessage,
        args: ArgumentStream,
        command: Command,
        entries: readonly IPreconditionContainer[],
        context?: PreconditionContext | undefined
    ) => PreconditionContainerReturn;

    messageParallel: (
        data: WAMessage,
        args: ArgumentStream,
        command: Command,
        entries: readonly IPreconditionContainer[],
        context?: PreconditionContext | undefined
    ) => PreconditionContainerReturn;
}
