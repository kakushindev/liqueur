<div align="center">

# liqueur

A command framework for WhatsApp bots built on [Baileys](https://github.com/WhiskeySockets/Baileys), inspired by [Sapphire](https://www.sapphirejs.dev).

[![GitHub](https://img.shields.io/github/license/kakushindev/liqueur)](https://github.com/kakushindev/liqueur/blob/main/LICENSE)
[![npm](https://img.shields.io/npm/v/liqueur?color=crimson&logo=npm&style=flat-square)](https://www.npmjs.com/package/liqueur)

[Documentation](https://kakushindev.github.io/liqueur/) · [Getting started](https://kakushindev.github.io/liqueur/guide/getting-started) · [Migrating to v2](https://kakushindev.github.io/liqueur/guide/migrating-to-v2)

</div>

## Features

- **Pieces**: commands, listeners and preconditions are classes in folders, loaded and reloadable through [@sapphire/pieces](https://github.com/sapphiredev/pieces).
- **Argument parsing**: quotes, flags and options via [@sapphire/lexure](https://github.com/sapphiredev/utilities/tree/main/packages/lexure).
- **Preconditions**: reusable checks combined with AND/OR, sequential or parallel, per command or global.
- **Baileys 7**: listen to any socket event, keep listeners across reconnections, print pairing QR codes.
- **Typed events** for every step of a command, from prefix match to completion.

## Requirements

- Node.js 24 or newer
- Baileys 7 (`baileys`)

## Installation

```sh
pnpm add liqueur baileys
# or
npm install liqueur baileys
```

## Quick start

```ts
import { makeCacheableSignalKeyStore, makeWASocket, useMultiFileAuthState } from "baileys";
// src/main.ts
import { FrameworkClient, container } from "liqueur";

const client = new FrameworkClient({
    baseUserDirectory: import.meta.dirname,
    fetchPrefix: () => "!",
    printQRInTerminal: true,
    loggerOptions: { name: "my-bot", debug: true },
    makeWASocket: async () => {
        const { state, saveCreds } = await useMultiFileAuthState("auth_state");
        container.saveCreds = saveCreds;
        return makeWASocket({
            auth: { creds: state.creds, keys: makeCacheableSignalKeyStore(state.keys, client.logger) },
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

```ts
import type { WAMessage } from "baileys";
// src/commands/ping.ts
import { ApplyOptions, Command, type CommandOptions } from "liqueur";

@ApplyOptions<CommandOptions>({ description: "Checks that the bot is alive" })
export class PingCommand extends Command {
    public override async messageRun(message: WAMessage): Promise<void> {
        await this.container.client.socket!.sendMessage(message.key.remoteJid!, { text: "Pong!" }, { quoted: message });
    }
}
```

liqueur leaves saving credentials and reconnecting to you, since both depend on your auth storage. The [Connection and auth](https://kakushindev.github.io/liqueur/guide/connection) guide has both listeners ready to copy.

## Documentation

The documentation lives in [`docs/`](./docs) and is published at **https://kakushindev.github.io/liqueur/**. To preview it locally:

```sh
pnpm install
pnpm docs:dev
```

## Development

```sh
pnpm install
pnpm lint      # oxlint + oxfmt --check
pnpm format    # oxfmt
pnpm compile   # tsc
```

## Credits

Thanks to the [Sapphire](https://github.com/sapphiredev/) developers for the inspiration and concepts. This framework is built on their packages and designs.

## License

[AGPL-3.0](./LICENSE)
