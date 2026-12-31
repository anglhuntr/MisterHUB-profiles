# MisterHUB profiles

Profiles for [MisterHUB](https://github.com/anglhuntr/MisterHUB), the open-source software for
the Cooler Master MasterHUB: 88 for apps, 77 for games and 4 soundboards. Browse and add them from MisterHUB's
Settings: **Add → Apps from the gallery…** or **Add → Games from the gallery…**.

Their icons are built into MisterHUB from 0.5.0 on. A profile you add takes the key style (soft
gradient, solid, glow or classic) of the profile you have open, so it matches the rest of your hub.

| Photoshop | Premiere Pro |
|:---:|:---:|
| <img src="screenshots/photoshop.png" alt="The Photoshop profile on the hub: select and transform tools on the keys, brush size, hardness and undo on the knobs"> | <img src="screenshots/premiere-pro.png" alt="The Premiere Pro profile on the hub: marking, cutting and exporting on the keys, zoom on a knob"> |
| **Factorio** | **Minecraft Java** |
| <img src="screenshots/factorio.png" alt="The Factorio profile on the hub: map, research, trains and blueprints on the keys, CPU load on the dial"> | <img src="screenshots/minecraft-java.png" alt="The Minecraft Java profile on the hub: inventory, chat, perspective and screenshots on the keys"> |
| **Rust** | **Reactions, a soundboard** |
| <img src="screenshots/rust.png" alt="The Rust profile on the hub: map, inventory, crafting, combat log, a timer and clips on the keys"> | <img src="screenshots/reactions.png" alt="The Reactions soundboard on the hub: applause, crickets, air horn and more, and a key that stops them"> |

The gallery in MisterHUB's Settings:

<img src="screenshots/gallery.png" alt="The profile gallery in Settings, showing games by kind, each with its logo and what its keys do">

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
   (`pause`), else `tabler-filled:`, else `tabler:`. No pictures, app logos or game logos on keys:
   logos are their owners' trademarks. For the logo beside the profile's name in the gallery, see
   [Logos](#logos).
4. Leave out `style` and `gauge`, which an export from MisterHUB 0.3.5 or later can have. MisterHUB
   gives the profile the style of whoever adds it, and versions before 0.3.5 can't read a profile
   with either.
5. Let color run across the profile's own keys (their `color`), with white icons (`icon_color`), and
   leave the shared bottom row dark. Keep red for keys that end or delete something. Fill all ten
   keys above that row, with labels short enough to stay large.
6. Put where the shortcuts come from in a comment at the top, and in `source` in `index.json`.
7. Add an entry to `index.json`, with `kind` set to `app` or `game` (which half of the gallery it's
   listed in) and a `group`, then run `powershell -File tools\update-index.ps1` to fill in its
   SHA-256.
8. Check it with MisterHUB's test, from a MisterHUB checkout:

   ```powershell
   $env:MISTERHUB_GALLERY = 'C:\path\to\MisterHUB-profiles\'; cargo test -p misterhubd a_gallery_folder_checks_out -- --ignored
   ```

   and check its icons and keys, with Node:

   ```powershell
   node tools\check.mjs C:\path\to\MisterHUB
   ```

GitHub runs all of these on every pull request.

## Soundboards

To make one of your own sounds, there's nothing to do here: in MisterHUB, **Add → Make a
soundboard…**. This is how one gets into the gallery.

A profile can come with sounds, from MisterHUB 0.6.0 on. They go in `sounds/<the profile's id>/`, as
WAV or MP3, at most 24 of them and 1 MB each, with names in small letters, digits and hyphens. A key
plays one with `{ sound = "sounds/<id>/<name>.wav" }`, and `update-index.ps1` lists them in
`index.json` with their SHA-256: MisterHUB takes no others.

Only sounds you made yourself, or that are free for anyone to share and change (CC0). None from
films, series, songs or games, however well known. The ones here are made by
[`tools/make-sounds.mjs`](tools/make-sounds.mjs) from sine waves and noise, so nobody else's
recording is in them.

## Logos

From 0.6.0 on, MisterHUB shows each app's or game's own logo in the gallery. None is kept here: `logo`
in `index.json` is only the address where whoever publishes the app shows it, and MisterHUB loads it
from there when you browse the gallery. It takes PNG, JPEG, WebP and ICO pictures from Steam, the
Microsoft Store, the App Store, Wikimedia Commons, and GitHub (for open-source apps).
Leave `logo` out for a profile that isn't for one app. An app you have installed shows its own icon.

If a logo is yours and you don't want it shown, open an issue.

## The plugin catalog

`plugins.json` lists the free, open-source Stream Deck plugins that MisterHUB (0.4.0 and later) offers
in **Settings → Plugins → Browse plugins…**. It holds no plugins, only where each author publishes
theirs and the SHA-256 of the file that was checked. MisterHUB downloads the plugin from there and
adds it only if it's that very file.

**Checked** means it started in MisterHUB on Windows, drew its keys and took presses, and that its files
showed nothing alarming. It isn't a security audit: a plugin is a program that can do whatever you can.
Those with `needs` weren't tried with that app or device.

To add or update one, change its entry (`version` as in the plugin's `manifest.json`, `url` among its
repository's releases, `size` and `sha256` of that file), try it in MisterHUB, and run:

```powershell
$env:MISTERHUB_GALLERY = 'C:\path\to\MisterHUB-profiles\'; cargo test -p misterhubd a_catalog_checks_out -- --ignored
```

Left out: plugins that ask for account passwords, that report usage without asking, or whose license or
source isn't public. If you made one of these plugins and don't want it listed, open an issue.

## Games

Game profiles use game hotkeys (`game_keys`): each presses one key by its place on the keyboard
and holds it a moment, the way games read the keyboard. A few use `hold_keys`, which keeps the key
down for as long as yours is, and need MisterHUB 0.4.0 or later. They never send a sequence, because
many games' rules forbid macros.

Profiles for shooters played against others have nothing that moves, aims, fires or buys: only the
map, the scoreboard, menus, clips and readings. Few of these games say what they think of a key like
that, so read your game's own rules first: each file's top comment says what was found. Where the
rules forbid outside input, the profile sends the game no keys at all (VALORANT, Marvel Rivals) or
there is none (Battlefield 6).

Some games run as administrator (the HoYoverse games, for one). Windows only lets keys reach those
from a program that runs as administrator too.

### Rust

The Rust profile's combat log and gestures are commands of the game's own, on F13 to F19: keys no
keyboard has, so nothing you use changes. Press F1 in the game and enter these once, one at a time:

```
bind f13 combatlog
bind f14 "gesture wave"
bind f15 "gesture friendly"
bind f16 "gesture thumbsup"
bind f17 "gesture hurry"
bind f18 "gesture point"
bind f19 "gesture shrug"
writecfg
```

## Security

If a profile could hurt someone who adds it, please report it privately, as
[SECURITY.md](SECURITY.md) explains, not in an issue.

## License

MIT; see [LICENSE](LICENSE). App and game names are their owners' trademarks and are used only to
say which app a profile is for.
