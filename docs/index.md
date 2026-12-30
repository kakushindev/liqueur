---
layout: home

hero:
    name: liqueur
    text: WhatsApp bots, the Sapphire way
    tagline: A command framework for Baileys with commands, listeners, preconditions and argument parsing, organised as hot-loadable pieces.
    actions:
        - theme: brand
          text: Get started
          link: /guide/getting-started
        - theme: alt
          text: What is liqueur?
          link: /guide/what-is-liqueur
        - theme: alt
          text: GitHub
          link: https://github.com/kakushindev/liqueur

features:
    - title: Pieces, not plumbing
      details: Drop a class into commands/, listeners/ or preconditions/ and it is loaded. Powered by @sapphire/pieces.
    - title: Real argument parsing
      details: Quotes, flags and options from @sapphire/lexure, with whitespace and newlines preserved.
    - title: Preconditions
      details: Gate commands with reusable checks, composed with AND/OR and run sequentially or in parallel.
    - title: Baileys 7 ready
      details: Listen to any socket event, survive reconnections, and print pairing QR codes to the terminal.
---
