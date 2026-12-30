import type { BaileysEventMap } from "baileys";
import qrcode from "qrcode-terminal";

import type { ListenerOptions } from "../stores/Listener.js";
import { Listener } from "../stores/Listener.js";

/** Prints pairing QR codes to the terminal; loaded only when `printQRInTerminal` is enabled. */
export class ConnectionUpdateQR extends Listener {
    public constructor(context: Listener.LoaderContext, options: ListenerOptions) {
        super(context, {
            ...options,
            event: "connection.update",
            emitter: "baileysEmitter"
        });
    }

    public run({ qr }: BaileysEventMap["connection.update"]): void {
        if (qr === undefined) return;
        qrcode.generate(qr, { small: true }, code => {
            this.container.client.logger.info(`Scan this QR code with WhatsApp (Linked devices):\n${code}`);
        });
    }
}
