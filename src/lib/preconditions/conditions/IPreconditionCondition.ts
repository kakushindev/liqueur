import type { ArgumentStream } from "@sapphire/lexure";
import type { proto } from "@whiskeysockets/baileys";

import type { Command } from "../../../stores/Command.js";
import type { PreconditionContext } from "../../../stores/Precondition.js";
import type { IPreconditionContainer, PreconditionContainerReturn } from "../IPreconditionContainer.js";

export interface IPreconditionCondition {
    messageSequential: (
        data: proto.IWebMessageInfo,
        args: ArgumentStream,
        command: Command,
        entries: readonly IPreconditionContainer[],
        context?: PreconditionContext | undefined
    ) => PreconditionContainerReturn;

    messageParallel: (
        data: proto.IWebMessageInfo,
        args: ArgumentStream,
        command: Command,
        entries: readonly IPreconditionContainer[],
        context?: PreconditionContext | undefined
    ) => PreconditionContainerReturn;
}
