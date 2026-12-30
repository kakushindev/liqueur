import { Result } from "@sapphire/result";

import type { IPreconditionCondition } from "./IPreconditionCondition.js";

export const PreconditionConditionAnd: IPreconditionCondition = {
    async messageSequential(data, args, command, entries, context) {
        for (const child of entries) {
            const result = await child.messageRun(data, args, command, context);
            if (result.isErr()) return result;
        }

        return Result.ok();
    },
    async messageParallel(data, args, command, entries, context) {
        const results = await Promise.all(entries.map(entry => entry.messageRun(data, args, command, context)));
        return results.find(res => res.isErr()) ?? Result.ok();
    }
};
