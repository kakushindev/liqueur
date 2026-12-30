# Connection and auth

liqueur creates the Baileys socket by calling your `makeWASocket` option, but leaves credentials and reconnection to you: both depend on where you store the auth state.

## Saving credentials

Baileys emits `creds.update` whenever the credentials change. Save them, or the session is lost on restart:

```ts [src/listeners/credsUpdate.ts]
import { ApplyOptions, Listener, type ListenerOptions } from "liqueur";

@ApplyOptions<ListenerOptions>({ event: "creds.update", emitter: "baileysEmitter" })
export class CredsUpdateListener extends Listener {
    public override async run(): Promise<void> {
        await this.container.saveCreds();
    }
}
```

`container.saveCreds` is set in the main file of [Getting started](./getting-started.md#the-main-file).

`useMultiFileAuthState` keeps the session in a folder and suits a single process. For other storage, implement Baileys' `AuthenticationState` yourself; the Baileys docs at [baileys.wiki](https://baileys.wiki) cover the options.

## Pairing

### QR code

Set `printQRInTerminal: true` on the client. Each QR code Baileys emits is printed through the logger. Scan it in WhatsApp under **Settings → Linked devices**.

Baileys 7 removed its own `printQRInTerminal` socket option, so do not pass it to `makeWASocket`.

### Pairing code

To pair with a phone number instead, request a code once the socket is connecting:

```ts
const socket = await client.login();
if (!socket.authState.creds.registered) {
    const code = await socket.requestPairingCode("6281010101010");
    client.logger.info(`Pairing code: ${code}`);
}
```

## Reconnecting

When the connection closes, call `client.login()` again. liqueur creates a new socket, keeps every loaded piece, and moves `"baileysEmitter"` listeners to the new socket.

```ts [src/listeners/connectionUpdate.ts]
import { DisconnectReason, type BaileysEventMap } from "baileys";
import { ApplyOptions, Listener, type ListenerOptions } from "liqueur";

const fatal = new Set<number>([DisconnectReason.loggedOut, DisconnectReason.connectionReplaced]);

@ApplyOptions<ListenerOptions>({ event: "connection.update", emitter: "baileysEmitter" })
export class ConnectionUpdateListener extends Listener {
    public override async run({ connection, lastDisconnect }: BaileysEventMap["connection.update"]): Promise<void> {
        const { client } = this.container;
        if (connection === "open") {
            client.logger.info("Connected to WhatsApp.");
            return;
        }
        if (connection !== "close") return;

        const statusCode = (lastDisconnect?.error as { output?: { statusCode?: number } } | undefined)?.output
            ?.statusCode;
        if (statusCode !== undefined && fatal.has(statusCode)) {
            client.logger.error(`Connection closed (${statusCode}); not reconnecting. Pair again.`);
            return;
        }

        client.logger.warn(`Connection closed (${lastDisconnect?.error?.message ?? "unknown reason"}), reconnecting.`);
        await client.login();
    }
}
```

`loggedOut` means the device was unlinked and the stored credentials no longer work: delete the auth folder and pair again. `connectionReplaced` means another client opened the same session.
