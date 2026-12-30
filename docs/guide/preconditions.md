# Preconditions

A precondition is a reusable check that runs before a command. It is a class extending `Precondition` in a file under `preconditions/`, and returns `this.ok()` or `this.error()`.

## Example: owner-only commands

This uses the `DEVS` variable from [Configuration](./configuration.md#environment-variables):

```ts [src/preconditions/OwnerOnly.ts]
import { jidDecode, type WAMessage } from "baileys";
import { Precondition } from "liqueur";

const devs = new Set<string>(JSON.parse(process.env.DEVS ?? "[]"));

export class OwnerOnly extends Precondition {
    public override messageRun(message: WAMessage) {
        const { key } = message;
        // Baileys 7 may address a sender by LID; the *Alt fields hold the phone-number form.
        const senders = [key.participant, key.participantAlt, key.remoteJid, key.remoteJidAlt];
        const isOwner = key.fromMe || senders.some(jid => devs.has(jidDecode(jid ?? undefined)?.user ?? ""));
        return isOwner ? this.ok() : this.error({ message: "This command is only for the bot owners." });
    }
}

declare module "liqueur" {
    interface Preconditions {
        OwnerOnly: never;
    }
}
```

The `Preconditions` interface makes the name type-checked in commands:

```ts
@ApplyOptions<CommandOptions>({
    description: "Reloads a command",
    preconditions: ["OwnerOnly"]
})
export class ReloadCommand extends Command {}
```

A denied command emits `messageCommandDenied` with the `UserError` and the payload. Reply from a [listener](./listeners.md) to tell the user.

## Context

Preconditions can take a context object. Declare its type in `Preconditions`, then pass it with the name:

```ts
declare module "liqueur" {
    interface Preconditions {
        Cooldown: { seconds: number };
    }
}

// In a command:
preconditions: [{ name: "Cooldown", context: { seconds: 10 } }];

// In the precondition:
public override messageRun(message: WAMessage, args: ArgumentStream, command: Command, context: PreconditionContext) {
    const seconds = context.seconds as number;
    // ...
}
```

The context also contains the command [payload](../reference/events.md#payloads) (`message`, `prefix`, `commandName`, `parameters`, `command`, `args`).

## Combining

An array of entries is an AND; a nested array is an OR; nesting alternates:

```ts
// OwnerOnly AND (GroupOnly OR PrivateOnly)
preconditions: ["OwnerOnly", ["GroupOnly", "PrivateOnly"]];
```

Use `{ entries, mode: PreconditionRunMode.Parallel }` to run a group in parallel.

## Global preconditions

A precondition with a `position` runs before every command, ordered by position:

```ts
@ApplyOptions<PreconditionOptions>({ position: 1 })
export class NotBlacklisted extends Precondition {
    public override async messageRun(message: WAMessage) {
        return (await isBlacklisted(message)) ? this.error({ message: "You are blacklisted." }) : this.ok();
    }
}
```

## Arguments in preconditions

Preconditions receive the same `ArgumentStream` as the command. The stream is reset before the command runs, so a precondition may read arguments freely.
