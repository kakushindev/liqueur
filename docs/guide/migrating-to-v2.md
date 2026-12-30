# Migrating to v2

v2 moves to Baileys 7 and Node.js 24 and reworks command dispatch. Work through the list below.

## Requirements

- **Node.js 24** or newer.
- **Baileys 7**, published as `baileys`. Replace `@whiskeysockets/baileys` and install it yourself; it is now a peer dependency:

    ```sh
    pnpm remove @whiskeysockets/baileys
    pnpm add baileys
    ```

    ```ts
    import { makeWASocket } from "@whiskeysockets/baileys"; // [!code --]
    import { makeWASocket } from "baileys"; // [!code ++]
    ```

    Read Baileys' own migration notes at [baileys.wiki](https://baileys.wiki) for socket-level changes such as LIDs.

## Decorators

`@nezuchan/decorators` does not support `@sapphire/pieces` 5. Import `ApplyOptions` from liqueur:

```ts
import { ApplyOptions } from "@nezuchan/decorators"; // [!code --]
import { ApplyOptions } from "liqueur"; // [!code ++]
```

## QR codes

Baileys 7 ignores `printQRInTerminal` on the socket. Move it to the client:

```ts
new FrameworkClient({
    printQRInTerminal: true, // [!code ++]
    makeWASocket: () =>
        makeWASocket({
            auth,
            printQRInTerminal: true // [!code --]
        })
});
```

## Reconnecting

Calling `client.login()` again now keeps loaded pieces and re-attaches Baileys listeners to the new socket. If you worked around the old behaviour (pieces loaded twice, listeners stuck on the old socket), remove the workaround.

## Commands

- `messageRun(message, args)` gains a third parameter, `{ prefix, commandName }`.
- Arguments keep their original whitespace and newlines.
- Prefixes longer than one character work; `fetchPrefix` may return an array or `null`.
- Only new messages (`messages.upsert` with `type: "notify"`) run commands; every message of a batch is handled.

## Events

Payloads are objects with new field names:

| v1                                     | v2                                                            |
| -------------------------------------- | ------------------------------------------------------------- |
| `possibleMessageCommand(msg, content)` | `possibleMessageCommand({ message, prefix, content })`        |
| `{ msg, commandName, rawArgs }`        | `{ message, prefix, commandName, parameters }`                |
| `{ msg, command, rawArgs }`            | `{ message, prefix, commandName, parameters, command, args }` |

- `messageCommandAccepted` fires when preconditions pass, **before** the command runs. In v1 it fired after a successful run; listen to `messageCommandSuccess` for that.
- New: `messageCommandSuccess`, `messageCommandFinish`, and `listenerError` (listener errors were silently dropped).
- Removed: `registeringCommand`, `commandRegistered` (never emitted).

## Removed

- `Identifiers.PreconditionMissingChatInputHandler`, `PreconditionMissingContextMenuHandler`, `PreconditionMissingContextHandler` and `PreconditionMissingInteractionHandler`.
- `LoggerOptions.bindings`, which had no effect.

## Types

Message parameters are typed as Baileys' `WAMessage` instead of `proto.IWebMessageInfo`.
