# Client options

Options of `new FrameworkClient(options)`.

| Option                    | Type                                                                     | Default              | Description                                                                  |
| ------------------------- | ------------------------------------------------------------------------ | -------------------- | ---------------------------------------------------------------------------- |
| `makeWASocket`            | `() => Awaitable<WASocket>`                                              | (required)           | Creates the Baileys socket. Called on every `login()`.                       |
| `fetchPrefix`             | `(message: WAMessage) => Awaitable<string \| readonly string[] \| null>` | (required)           | Prefix or prefixes for a message; `null` ignores it. The longest match wins. |
| `baseUserDirectory`       | `string`                                                                 | main module's folder | Folder holding `commands/`, `listeners/` and `preconditions/`.               |
| `logger`                  | pino `Logger`                                                            |                      | Logger to use. Either `logger` or `loggerOptions` is required.               |
| `loggerOptions`           | `LoggerOptions`                                                          |                      | Creates a logger, see [Logging](../guide/configuration.md#logging).          |
| `allowSelfCommand`        | `boolean`                                                                | `false`              | Let messages sent by the bot's own account run commands.                     |
| `caseInsensitiveCommands` | `boolean`                                                                | `false`              | Match command names case-insensitively; names and aliases must be lowercase. |
| `printQRInTerminal`       | `boolean`                                                                | `false`              | Print pairing QR codes through the logger.                                   |

## FrameworkClient

| Member           | Type                               | Description                                                                                       |
| ---------------- | ---------------------------------- | ------------------------------------------------------------------------------------------------- |
| `login()`        | `() => Promise<WASocket>`          | Creates a socket. The first call loads every store; later calls move listeners to the new socket. |
| `socket`         | `WASocket \| undefined`            | The current socket.                                                                               |
| `baileysEmitter` | `BaileysEventEmitter \| undefined` | The current socket's `ev`.                                                                        |
| `stores`         | `StoreRegistry`                    | `commands`, `listeners` and `preconditions`.                                                      |
| `logger`         | pino `Logger`                      | The client's logger.                                                                              |
| `options`        | `FrameworkClientOptions`           | The options passed to the constructor.                                                            |

`FrameworkClient` is a Node.js `EventEmitter`; see [Events](./events.md).

## container

`container` (re-exported from `@sapphire/pieces`) is shared by every piece as `this.container`. It holds `client` and `stores`, and you can add your own properties:

```ts
import { container } from "liqueur";

container.db = new Database();

declare module "@sapphire/pieces" {
    interface Container {
        db: Database;
    }
}
```
