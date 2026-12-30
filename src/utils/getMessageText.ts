import type { WAMessage } from "baileys";
import { normalizeMessageContent } from "baileys";

/**
 * Returns the text of a message: its body for text messages, or its caption for media, invites and
 * live locations. Ephemeral, view-once and document-with-caption wrappers are unwrapped first.
 */
export function getMessageText(message: WAMessage): string | undefined {
    const content = normalizeMessageContent(message.message);
    if (!content) return undefined;

    return (
        content.conversation ||
        content.extendedTextMessage?.text ||
        content.imageMessage?.caption ||
        content.videoMessage?.caption ||
        content.documentMessage?.caption ||
        content.groupInviteMessage?.caption ||
        content.liveLocationMessage?.caption ||
        undefined
    );
}
