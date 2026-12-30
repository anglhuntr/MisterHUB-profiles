# MisterHUB profiles

Profiles for [MisterHUB](https://github.com/anglhuntr/MisterHUB), the open-source software for
the Cooler Master MasterHUB. Browse and add them from MisterHUB's Settings: **Add → Apps from the
gallery…** or **Add → Games from the gallery…**.

From MisterHUB 0.3.5 on, a profile you add takes the key style (soft gradient, solid, glow or
classic) of the profile you have open, so it matches the rest of your hub.

Each profile is one file in `profiles/`. It only presses keys, controls media and shows readings
on the hub. Before a profile is added, Settings lists anything it would do beyond that (programs it
starts, text it types), and marks anything risky in red.

**Untested** means the shortcuts come from the app's own documentation, but nobody has tried the
profile with the app yet. If you try one, open an issue to say how it went.

## Adding or changing a profile

1. Make the profile in MisterHUB, then export it (**⋯ → Export…** beside the profile's name), or copy its
   `[[profiles]]` section from your config file. A file holds exactly one profile.
2. Build it on `base = "Base"` (the base profile built into MisterHUB) or on another profile here, so the
   bottom row, dial and knobs match the rest.
3. Use only MisterHUB's built-in icons or its icon pack, solid ones where there are: a built-in name
   (`pause`), else `tabler-filled:`, else `tabler:`. No pictures, app logos or game logos: logos are
   their owners' trademarks.
4. Leave out `style` and `gauge`, which an export from MisterHUB 0.3.5 or later can have. MisterHUB
   gives the profile the style of whoever adds it, and versions before 0.3.5 can't read a profile
   with either.
5. Put where the shortcuts come from in a comment at the top, and in `source` in `index.json`.
6. Add an entry to `index.json`, with `kind` set to `app` or `game` (which half of the gallery it's
   listed in) and a `group`, then run `powershell -File tools\update-index.ps1` to fill in its
   SHA-256.
7. Check it with MisterHUB's test, from a MisterHUB checkout:

   ```powershell
   $env:MISTERHUB_GALLERY = 'C:\path\to\MisterHUB-profiles\'; cargo test -p misterhubd a_gallery_folder_checks_out -- --ignored
   ```

## Games

Game profiles use game hotkeys (`game_keys`): each presses one key by its place on the keyboard
and holds it a moment, the way games read the keyboard. They never send a sequence, because many
games' rules forbid macros. Games behind kernel anti-cheat that forbid all outside input are left
out.

Some games run as administrator (the HoYoverse games, for one). Windows only lets keys reach those
from a program that runs as administrator too.

## Security

If a profile could hurt someone who adds it, please report it privately, as
[SECURITY.md](SECURITY.md) explains, not in an issue.

## Licence

MIT; see [LICENSE](LICENSE). App and game names are their owners' trademarks and are used only to
say which app a profile is for.
