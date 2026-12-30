# Arguments

The text after the command name is split by [@sapphire/lexure](https://github.com/sapphiredev/utilities/tree/main/packages/lexure) into parameters, flags and options, and handed to `messageRun` as an `ArgumentStream`.

```
!echo hello "big world" --loud --times=3
```

| Method                 | Result                                    |
| ---------------------- | ----------------------------------------- |
| `args.single()`        | `Some("hello")`, then `Some("big world")` |
| `args.many()`          | the remaining parameters as `Parameter[]` |
| `args.flag("loud")`    | `true`                                    |
| `args.option("times")` | `Some("3")`                               |
| `args.finished`        | `true` once every parameter is consumed   |

Methods return `Option` or `Result` values from [@sapphire/result](https://github.com/sapphiredev/utilities/tree/main/packages/result):

```ts
const name = args.single().unwrapOr("stranger");
const times = args.singleParse(value => {
    const number = Number(value);
    return Number.isInteger(number) ? Result.ok(number) : Result.err("not a number");
});
```

Import `ArgumentStream` types from `@sapphire/lexure` and `Result` from `@sapphire/result` if you use them directly.

Whitespace inside the parameter text is preserved, including newlines, so multi-line input reaches the lexer unchanged.

## Flags and options

Flags and options are only recognised when the command allows them:

```ts
@ApplyOptions<CommandOptions>({
    description: "Rolls dice",
    flags: ["verbose"], // --verbose, -verbose
    options: ["sides"] // --sides=20, --sides:20
})
```

`true` accepts any flag or option. With the default `[]`, `--verbose` stays a plain parameter.

## Quotes

Words inside a quote pair form one parameter. The defaults are `"…"`, `“…”` (iOS), `「…」` and `«…»`. Override them with the `quotes` option.

## Raw text

Every command event payload carries `parameters`, the raw text after the command name. To read it in `messageRun`, listen to `messageCommandAccepted`, or re-join the stream:

```ts
const text = args
    .many()
    .unwrapOr([])
    .map(parameter => parameter.value)
    .join(" ");
```
