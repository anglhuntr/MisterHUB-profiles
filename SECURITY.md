# Security

## Reporting a harmful profile

If a profile here could hurt someone who adds it, please report it privately, not in a public
issue: on this repository's **Security** tab, click **Report a vulnerability**
([direct link](https://github.com/anglhuntr/MisterHUB-profiles/security/advisories/new)). Only
the maintainer sees the report.

Say which profile, which key or action, and what it does.

## What counts

- A profile that starts a program, runs a command, or types into the Run box, a terminal or
  anywhere else that would run what it types.
- A profile that opens a link to a site that isn't what its label says.
- A profile that hides what it does: a label or icon that doesn't match its action.
- A game profile that sends sequences of keys (macros), which many games' rules forbid and which
  can get an account banned.
- Changes to `index.json` that list a profile under the wrong file or with a wrong SHA-256.

A profile that is merely wrong (a shortcut that doesn't work, a missing key) isn't a security
problem: open an issue for that.

## What happens next

The profile comes out of `index.json` first, which hides it from the gallery in MisterHUB
within about a quarter of an hour, then it's fixed or removed. You'll be credited in the advisory
unless you'd rather not be.

A profile someone already added is a copy in their own MisterHUB, which the gallery can't change.
If it's harmful, the advisory says how to spot it and remove it.

## MisterHUB itself

If a profile gets past the list Settings shows before adding one (it should name every program,
command and link a profile would use), that's a problem in MisterHUB: report it on
[MisterHUB's Security tab](https://github.com/anglhuntr/MisterHUB/security/advisories/new)
instead.
