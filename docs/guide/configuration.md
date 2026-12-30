# Configuration

## Client options

The `FrameworkClient` constructor takes every option liqueur reads. See [Client options](../reference/client-options.md) for the full list. The ones most bots set:

```ts
const client = new FrameworkClient({
    baseUserDirectory: import.meta.dirname,
    fetchPrefix: () => "!",
    makeWASocket: () => makeWASocket({/* ... */}),
    loggerOptions: { name: "my-bot", debug: true },
    printQRInTerminal: true
});
```

## Environment variables

liqueur itself reads no environment variables. A bot usually keeps its own settings in a `.env` file next to `package.json`:

```sh [.env]
# The bot's environment (production or development)
NODE_ENV=development

# The bot's prefix
BOT_PREFIX=/

# Developers' numbers: country code + number, no "+" or spaces
# Example: 6281010101010
DEVS=["62xxxxxxxx"]
```

Node.js 24 loads it without extra packages:

```ts
process.loadEnvFile(); // reads ./.env into process.env

const prefix = process.env.BOT_PREFIX ?? "!";
const devs: string[] = JSON.parse(process.env.DEVS ?? "[]");
const debug = process.env.NODE_ENV !== "production";
```

Add `.env` to `.gitignore`. `DEVS` is used by the `OwnerOnly` example in [Preconditions](./preconditions.md#example-owner-only-commands).

## Prefixes

`fetchPrefix` runs for every incoming message, so a prefix can depend on the chat:

```ts
fetchPrefix: async message => {
    const jid = message.key.remoteJid!;
    return (await db.getPrefix(jid)) ?? ["!", "/"];
};
```

- Return a string, an array of strings, or `null` to ignore the message.
- When several prefixes match, the longest one wins, so `"!"` and `"!!"` can coexist.
- The prefix is matched exactly; a prefix such as `"bot "` includes its trailing space.

## Logging

Pass a [pino](https://getpino.io) logger as `logger`, or `loggerOptions` to let liqueur create one:

| Option                 | Type                     | Description                                                                          |
| ---------------------- | ------------------------ | ------------------------------------------------------------------------------------ |
| `name`                 | `string`                 | Logger name; also the `application` label in Loki.                                   |
| `debug`                | `boolean`                | Log at `debug` level instead of `info`.                                              |
| `lokiHost`             | `URL`                    | Also ship logs to [Grafana Loki](https://grafana.com/oss/loki/) through `pino-loki`. |
| `lokiAdditionalLabels` | `Record<string, string>` | Extra Loki labels.                                                                   |

Logs are pretty-printed with `pino-pretty`. Pass `client.logger` to `makeWASocket` so Baileys logs through the same logger.
