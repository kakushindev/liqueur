# Listeners

A listener is a class extending `Listener` in a file under `listeners/`. It subscribes to one event of one emitter.

```ts [src/listeners/commandDenied.ts]
import {
    ApplyOptions,
    Events,
    Listener,
    type ListenerOptions,
    type MessageCommandRunPayload,
    type UserError
} from "liqueur";

@ApplyOptions<ListenerOptions>({ event: Events.MessageCommandDenied })
export class CommandDeniedListener extends Listener {
    public override async run(error: UserError, { message }: MessageCommandRunPayload): Promise<void> {
        await this.container.client.socket!.sendMessage(
            message.key.remoteJid!,
            { text: error.message },
            { quoted: message }
        );
    }
}
```

## Options

| Option    | Type                        | Default           | Description                                   |
| --------- | --------------------------- | ----------------- | --------------------------------------------- |
| `event`   | `string \| symbol`          | piece name        | The event to listen to.                       |
| `emitter` | `string \| ListenerEmitter` | `FrameworkClient` | A property name on the client, or an emitter. |
| `once`    | `boolean`                   | `false`           | Run once, then unload.                        |

## Client events

Without `emitter`, a listener receives the `FrameworkClient`'s own events, listed in [Events](../reference/events.md).

## Baileys events

Set `emitter: "baileysEmitter"` to listen to the Baileys socket (`sock.ev`). `event` is a key of Baileys' `BaileysEventMap`:

```ts
import type { BaileysEventMap } from "baileys";

@ApplyOptions<ListenerOptions>({ event: "group-participants.update", emitter: "baileysEmitter" })
export class GroupParticipantsListener extends Listener {
    public override run({ id, participants, action }: BaileysEventMap["group-participants.update"]): void {
        this.container.client.logger.info({ id, participants, action }, "Group participants changed");
    }
}
```

Each `login()` creates a new socket. Listeners bound to `"baileysEmitter"` are moved to the new socket automatically, so they keep working after a [reconnection](./connection.md#reconnecting).

## Errors

An error thrown in `run` is emitted as `listenerError` with `(error, { piece })`. When nothing listens to `listenerError`, it is logged instead:

```ts
@ApplyOptions<ListenerOptions>({ event: ListenerEvents.ListenerError })
export class ListenerErrorListener extends Listener {
    public override run(error: unknown, { piece }: ListenerErrorPayload): void {
        this.container.client.logger.error({ err: error }, `Listener ${piece.name} failed`);
    }
}
```

## Built-in listeners

liqueur registers these listeners itself. Their names start with `Core`, so your own files never replace them.

| Name                         | Event                    | Purpose                                         |
| ---------------------------- | ------------------------ | ----------------------------------------------- |
| `CoreMessagesUpsert`         | `messages.upsert`        | Detects prefixed messages.                      |
| `CorePossibleMessageCommand` | `possibleMessageCommand` | Resolves the command.                           |
| `CorePreMessageCommandRun`   | `preMessageCommandRun`   | Runs preconditions and the command.             |
| `CoreConnectionUpdateQR`     | `connection.update`      | Prints QR codes; only with `printQRInTerminal`. |
