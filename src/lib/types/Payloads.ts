import type { ArgumentStream } from "@sapphire/lexure";
import type { WAMessage } from "baileys";

import type { Command } from "../../stores/Command.js";

/** Passed to `Command#messageRun` as its third argument. */
export type MessageCommandContext = {
    /** The prefix the message started with. */
    prefix: string;
    /** The command name or alias as typed by the user. */
    commandName: string;
};

export type PossibleMessageCommandPayload = {
    message: WAMessage;
    prefix: string;
    /** The message text without the prefix. */
    content: string;
};

export type UnknownMessageCommandPayload = MessageCommandContext & {
    message: WAMessage;
    /** The text after the command name, whitespace preserved. */
    parameters: string;
};

export type MessageCommandPayload = UnknownMessageCommandPayload & {
    command: Command;
};

export type MessageCommandRunPayload = MessageCommandPayload & {
    args: ArgumentStream;
};

export type MessageCommandSuccessPayload = MessageCommandRunPayload & {
    result: unknown;
};

export type MessageCommandFinishPayload = MessageCommandRunPayload & {
    success: boolean;
    /** Milliseconds `messageRun` took. */
    duration: number;
};
