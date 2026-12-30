# What is liqueur?

liqueur is a command framework for WhatsApp bots built on [Baileys](https://github.com/WhiskeySockets/Baileys). Its design follows the [Sapphire framework](https://www.sapphirejs.dev) for Discord: a bot is a set of **pieces**, small classes loaded from folders, grouped in **stores**.

| Store           | Folder           | Piece                                |
| --------------- | ---------------- | ------------------------------------ |
| `commands`      | `commands/`      | [`Command`](./commands.md)           |
| `listeners`     | `listeners/`     | [`Listener`](./listeners.md)         |
| `preconditions` | `preconditions/` | [`Precondition`](./preconditions.md) |

The `FrameworkClient` owns the Baileys socket, loads the stores, and turns incoming messages into commands:

1. Baileys emits `messages.upsert`. Only new messages (`type: "notify"`) are considered; history sync is skipped.
2. The message text, or the caption of a media message, is checked against your [prefixes](./configuration.md#prefixes).
3. The first word after the prefix is looked up as a command name or alias. No match emits `unknownMessageCommandName`.
4. Global preconditions run, then the command's own. A failure emits `messageCommandDenied`.
5. `messageCommandAccepted` is emitted and the command's `messageRun` runs.
6. `messageCommandSuccess` or `messageCommandError` follows, then `messageCommandFinish`.

Every step emits an [event](../reference/events.md) you can listen to, for example to reply when a precondition denies a command.

## Requirements

- Node.js 24 or newer
- Baileys 7 (`baileys` on npm), installed next to liqueur
