# Commands

A command is a class extending `Command` in a file under `commands/`. Its name is the file name unless you set `name`.

```ts [src/commands/general/echo.ts]
import type { ArgumentStream } from "@sapphire/lexure";
import type { WAMessage } from "baileys";
import { ApplyOptions, Command, type CommandOptions, type MessageCommandContext } from "liqueur";

@ApplyOptions<CommandOptions>({
    description: "Repeats what you say",
    aliases: ["say"],
    usage: "<text>"
})
export class EchoCommand extends Command {
    public override async messageRun(
        message: WAMessage,
        args: ArgumentStream,
        context: MessageCommandContext
    ): Promise<void> {
        const text = args
            .many()
            .unwrapOr([])
            .map(parameter => parameter.value)
            .join(" ");
        const reply = text || `Usage: ${context.prefix}${context.commandName} ${this.options.usage}`;
        await this.container.client.socket!.sendMessage(message.key.remoteJid!, { text: reply }, { quoted: message });
    }
}
```

`messageRun` receives:

| Parameter | Type                    | Description                                               |
| --------- | ----------------------- | --------------------------------------------------------- |
| `message` | `WAMessage`             | The Baileys message.                                      |
| `args`    | `ArgumentStream`        | The parsed parameters, see [Arguments](./arguments.md).   |
| `context` | `MessageCommandContext` | `prefix` used and `commandName` as typed (name or alias). |

Its return value is passed to `messageCommandSuccess`; a thrown error goes to `messageCommandError`. See [Events](../reference/events.md).

## Options

| Option          | Type                            | Default                  | Description                                                        |
| --------------- | ------------------------------- | ------------------------ | ------------------------------------------------------------------ |
| `name`          | `string`                        | file name                | The command name.                                                  |
| `aliases`       | `string[]`                      | `[]`                     | Other names the command answers to.                                |
| `description`   | `string`                        | (required)               | Shown by help commands you write.                                  |
| `usage`         | `string`                        |                          | Free-form usage text.                                              |
| `enabled`       | `boolean`                       | `true`                   | Disabled commands emit `messageCommandDisabled`.                   |
| `preconditions` | `PreconditionEntryResolvable[]` | `[]`                     | See [Preconditions](./preconditions.md).                           |
| `flags`         | `boolean \| string[]`           | `[]`                     | Accepted flags, see [Arguments](./arguments.md#flags-and-options). |
| `options`       | `boolean \| string[]`           | `[]`                     | Accepted options.                                                  |
| `prefixes`      | `string[]`                      | `["--", "-", "—"]`       | Flag and option prefixes.                                          |
| `separators`    | `string[]`                      | `["=", ":"]`             | Option key/value separators.                                       |
| `quotes`        | `[string, string][]`            | `""`, `“”`, `「」`, `«»` | Quote pairs grouping words into one parameter.                     |

## ApplyOptions

`ApplyOptions` passes options to a piece without writing a constructor. It works with TypeScript's `experimentalDecorators` and with standard ECMAScript decorators. Without decorators, write the constructor yourself:

```ts
export class EchoCommand extends Command {
    public constructor(context: Command.LoaderContext, options: CommandOptions) {
        super(context, { ...options, description: "Repeats what you say", aliases: ["say"] });
    }
}
```

`ApplyOptions` also accepts a function of the loader context, for options that depend on the file:

```ts
@ApplyOptions<CommandOptions>(context => ({ description: `Loaded from ${context.path}` }))
```

## Categories

Folders under `commands/` become categories:

| File                                | `category` | `subCategory` |
| ----------------------------------- | ---------- | ------------- |
| `commands/ping.ts`                  | `null`     | `null`        |
| `commands/general/ping.ts`          | `general`  | `null`        |
| `commands/admin/moderation/kick.ts` | `admin`    | `moderation`  |

`fullCategory` holds every folder.

## Case-insensitive names

With `caseInsensitiveCommands: true`, `!PING` and `!Ping` run `ping`. Names and aliases must then be lowercase, since the typed name is lowercased before the lookup.

## Reloading

Commands are pieces and can be reloaded at runtime, for example from an owner-only command:

```ts
await this.container.stores.get("commands").get("echo")?.reload();
```
