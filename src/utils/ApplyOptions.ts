import type { Piece, PieceOptions } from "@sapphire/pieces";

// oxlint-disable-next-line typescript/no-explicit-any -- constructor parameters are checked by the piece itself
type PieceConstructor = new (...args: any[]) => Piece;

/**
 * Class decorator that merges the given options into the options a piece is constructed with.
 * Works with both legacy (`experimentalDecorators`) and standard ECMAScript decorators.
 *
 * @param options The options, or a function receiving the loader context and returning them.
 * @example
 * ```ts
 * @ApplyOptions<CommandOptions>({ name: "ping", description: "Replies with pong" })
 * export class PingCommand extends Command {}
 * ```
 */
export function ApplyOptions<Options extends PieceOptions>(
    options: Options | ((context: Piece.LoaderContext) => Options)
): <Target extends PieceConstructor>(target: Target, context?: ClassDecoratorContext<Target>) => Target {
    return target =>
        new Proxy(target, {
            construct: (ctor, [context, baseOptions = {}]: [Piece.LoaderContext, PieceOptions?]) =>
                new ctor(context, {
                    ...baseOptions,
                    ...(typeof options === "function" ? options(context) : options)
                })
        });
}
