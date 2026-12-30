import type { ArgumentStream } from "@sapphire/lexure";
import type { Result } from "@sapphire/result";
import type { Awaitable } from "@sapphire/utilities";
import type { proto } from "@whiskeysockets/baileys";

import type { Command } from "../../stores/Command.js";
import type { PreconditionContext } from "../../stores/Precondition.js";
import type { UserError } from "../errors/UserError.js";

export type PreconditionContainerResult = Result<unknown, UserError>;

export type PreconditionContainerReturn = Awaitable<PreconditionContainerResult>;

export type AsyncPreconditionContainerReturn = Promise<PreconditionContainerResult>;

export interface IPreconditionContainer {
    messageRun: (
        data: proto.IWebMessageInfo,
        args: ArgumentStream,
        command: Command,
        context?: PreconditionContext
    ) => PreconditionContainerReturn;
}
