# Getting started

## Install

::: code-group

```sh [pnpm]
pnpm add liqueur baileys
```

```sh [npm]
npm install liqueur baileys
```

```sh [yarn]
yarn add liqueur baileys
```

:::

`baileys` is a peer dependency: your bot and liqueur share the same copy, so the socket and message types match.

liqueur is an ES module. Set `"type": "module"` in your `package.json`.

## Project layout

```
my-bot/
├── src/
│   ├── main.ts
│   ├── commands/
│   │   └── general/
│   │       └── ping.ts
│   ├── listeners/
│   │   ├── connectionUpdate.ts
│   │   └── credsUpdate.ts
│   └── preconditions/
│       └── OwnerOnly.ts
├── .env
├── package.json
└── tsconfig.json
```

Pieces are loaded from the compiled output, so `baseUserDirectory` points at the directory holding `commands/`, `listeners/` and `preconditions/` after compilation (for example `dist`). Subfolders of `commands/` become the command's [category](./commands.md#categories).

## TypeScript setup

```json
{
    "compilerOptions": {
        "target": "ES2024",
        "module": "NodeNext",
        "moduleResolution": "NodeNext",
        "rootDir": "src",
        "outDir": "dist",
        "strict": true,
        "experimentalDecorators": true
    },
    "include": ["src"]
}
```

`experimentalDecorators` is optional: [`ApplyOptions`](./commands.md#applyoptions) works with both legacy and standard decorators.

## The main file

```ts [src/main.ts]
import { makeCacheableSignalKeyStore, makeWASocket, useMultiFileAuthState } from "baileys";
import { FrameworkClient, container } from "liqueur";

process.loadEnvFile();

const client = new FrameworkClient({
    baseUserDirectory: import.meta.dirname,
    fetchPrefix: () => process.env.BOT_PREFIX ?? "!",
    printQRInTerminal: true,
    loggerOptions: {
        name: "my-bot",
        debug: process.env.NODE_ENV !== "production"
    },
    makeWASocket: async () => {
        const { state, saveCreds } = await useMultiFileAuthState("auth_state");
        container.saveCreds = saveCreds;
        return makeWASocket({
            auth: {
                creds: state.creds,
                keys: makeCacheableSignalKeyStore(state.keys, client.logger)
            },
            logger: client.logger
        });
    }
});

await client.login();

declare module "@sapphire/pieces" {
    interface Container {
        saveCreds: () => Promise<void>;
    }
}
```

liqueur does not store credentials or reconnect by itself, because both depend on your auth storage. Add the two listeners from [Connection and auth](./connection.md) before running the bot.

::: tip
`declare module "@sapphire/pieces"` needs `@sapphire/pieces` resolvable from your project. With pnpm, add it as a dependency (`pnpm add @sapphire/pieces`).
:::

## Your first command

```ts [src/commands/general/ping.ts]
import type { WAMessage } from "baileys";
import { ApplyOptions, Command, type CommandOptions } from "liqueur";

@ApplyOptions<CommandOptions>({
    description: "Checks that the bot is alive",
    aliases: ["p"]
})
export class PingCommand extends Command {
    public override async messageRun(message: WAMessage): Promise<void> {
        await this.container.client.socket!.sendMessage(message.key.remoteJid!, { text: "Pong!" }, { quoted: message });
    }
}
```

Compile and run, scan the QR code with WhatsApp (**Linked devices**), then send `!ping` from another account.
