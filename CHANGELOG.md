# Changelog

## 2.0.0

See [Migrating to v2](https://kakushindev.github.io/liqueur/guide/migrating-to-v2) for upgrade steps.

### Breaking changes

- Node.js 24 or newer is required.
- Baileys 7 is required, published as `baileys` instead of `@whiskeysockets/baileys`, and is now a peer dependency.
- `@nezuchan/decorators` is no longer a dependency; import `ApplyOptions` from liqueur.
- Event payloads are objects: `{ message, prefix, commandName, parameters, command, args }` replaces `{ msg, command, rawArgs }`, and `possibleMessageCommand` receives `{ message, prefix, content }`.
- `messageCommandAccepted` fires after preconditions pass, before the command runs. Use the new `messageCommandSuccess` for the v1 meaning.
- Only `messages.upsert` events of type `notify` run commands.
- Removed the `registeringCommand` and `commandRegistered` events, which were never emitted.
- Removed `Identifiers.PreconditionMissingChatInputHandler`, `PreconditionMissingContextMenuHandler`, `PreconditionMissingContextHandler` and `PreconditionMissingInteractionHandler`.
- Removed `LoggerOptions.bindings`, which had no effect.
- Message parameters are typed as Baileys' `WAMessage`.

### Features

- `printQRInTerminal` client option prints pairing QR codes, replacing the socket option Baileys 7 removed.
- `fetchPrefix` may return several prefixes or `null`, and may be synchronous; the longest matching prefix wins.
- `caseInsensitiveCommands` client option.
- `Command#messageRun` receives a third argument, `{ prefix, commandName }`.
- New `messageCommandSuccess`, `messageCommandFinish` and `listenerError` events, with exported payload types.
- `login()` returns the socket; `socket` and `baileysEmitter` are typed.
- Exports `ApplyOptions` (legacy and standard decorators), the stores, `FlagUnorderedStrategy`, the precondition containers and conditions, `getMessageText` and `container`.

### Bug fixes

- Calling `login()` again to reconnect no longer reloads every piece; listeners bound to `baileysEmitter` move to the new socket instead of staying on the closed one.
- `once` listeners work on the Baileys emitter.
- Listener errors are emitted or logged instead of being dropped.
- Every message of a `messages.upsert` batch is handled, not only the first.
- Prefixes longer than one character work.
- Command arguments keep their whitespace and newlines.
- Captions inside ephemeral, view-once and document-with-caption messages are read.
- Arguments read by a precondition are still available to the command.

### Tooling

- ESLint replaced by oxlint and oxfmt.
- Documentation site built with VitePress.
