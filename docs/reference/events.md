# Events

Events emitted by the `FrameworkClient`. Use the `Events` and `ListenerEvents` enums for the names.

| Event                                     | Arguments                               | When                                               |
| ----------------------------------------- | --------------------------------------- | -------------------------------------------------- |
| `possibleMessageCommand`                  | `PossibleMessageCommandPayload`         | A new message starts with a prefix.                |
| `unknownMessageCommandName`               | `UnknownMessageCommandPayload`          | No command or alias matches.                       |
| `messageCommandDisabled`                  | `MessageCommandPayload`                 | The command is disabled.                           |
| `commandDoesNotHaveMessageCommandHandler` | `MessageCommandPayload`                 | The command has no `messageRun`.                   |
| `preMessageCommandRun`                    | `MessageCommandPayload`                 | The command is about to run its preconditions.     |
| `messageCommandDenied`                    | `UserError`, `MessageCommandRunPayload` | A precondition failed.                             |
| `messageCommandAccepted`                  | `MessageCommandRunPayload`              | Every precondition passed; `messageRun` runs next. |
| `messageCommandSuccess`                   | `MessageCommandSuccessPayload`          | `messageRun` resolved.                             |
| `messageCommandError`                     | `unknown`, `MessageCommandRunPayload`   | `messageRun` threw or rejected.                    |
| `messageCommandFinish`                    | `MessageCommandFinishPayload`           | `messageRun` settled.                              |
| `listenerError`                           | `unknown`, `ListenerErrorPayload`       | A listener's `run` threw.                          |

Baileys' own events (`messages.upsert`, `connection.update`, `creds.update`, …) are emitted by the socket, not the client. Listen to them with `emitter: "baileysEmitter"`; see [Listeners](../guide/listeners.md#baileys-events).

## Payloads

Each payload extends the one above it.

| Type                            | Fields                                                                                 |
| ------------------------------- | -------------------------------------------------------------------------------------- |
| `PossibleMessageCommandPayload` | `message: WAMessage`, `prefix: string`, `content: string` (text without the prefix)    |
| `UnknownMessageCommandPayload`  | `message`, `prefix`, `commandName: string`, `parameters: string` (text after the name) |
| `MessageCommandPayload`         | + `command: Command`                                                                   |
| `MessageCommandRunPayload`      | + `args: ArgumentStream`                                                               |
| `MessageCommandSuccessPayload`  | + `result: unknown` (what `messageRun` returned)                                       |
| `MessageCommandFinishPayload`   | + `success: boolean`, `duration: number` (milliseconds)                                |
| `ListenerErrorPayload`          | `piece: Listener`                                                                      |

## Example: log slow commands

```ts
@ApplyOptions<ListenerOptions>({ event: Events.MessageCommandFinish })
export class SlowCommandListener extends Listener {
    public override run({ command, duration }: MessageCommandFinishPayload): void {
        if (duration > 2000) this.container.client.logger.warn(`${command.name} took ${Math.round(duration)} ms`);
    }
}
```
