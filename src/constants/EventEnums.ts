export enum ListenerEvents {
    /** `(error: unknown, payload: ListenerErrorPayload)`: a listener threw. */
    ListenerError = "listenerError"
}

export enum Events {
    /** `(payload: PossibleMessageCommandPayload)`: a message starts with a prefix. */
    PossibleMessageCommand = "possibleMessageCommand",
    /** `(payload: UnknownMessageCommandPayload)`: no command or alias matches the name. */
    UnknownMessageCommandName = "unknownMessageCommandName",
    /** `(payload: MessageCommandPayload)`: the command has no `messageRun` method. */
    CommandDoesNotHaveMessageCommandHandler = "commandDoesNotHaveMessageCommandHandler",
    /** `(payload: MessageCommandPayload)`: the command is disabled. */
    MessageCommandDisabled = "messageCommandDisabled",
    /** `(payload: MessageCommandPayload)`: the command was found and is about to run its preconditions. */
    PreMessageCommandRun = "preMessageCommandRun",
    /** `(error: UserError, payload: MessageCommandRunPayload)`: a precondition failed. */
    MessageCommandDenied = "messageCommandDenied",
    /** `(payload: MessageCommandRunPayload)`: every precondition passed; `messageRun` runs next. */
    MessageCommandAccepted = "messageCommandAccepted",
    /** `(payload: MessageCommandSuccessPayload)`: `messageRun` resolved. */
    MessageCommandSuccess = "messageCommandSuccess",
    /** `(error: unknown, payload: MessageCommandRunPayload)`: `messageRun` threw or rejected. */
    MessageCommandError = "messageCommandError",
    /** `(payload: MessageCommandFinishPayload)`: `messageRun` settled, successfully or not. */
    MessageCommandFinish = "messageCommandFinish"
}
