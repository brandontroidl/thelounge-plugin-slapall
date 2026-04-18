# thelounge-plugin-slapall

Adds a `/slapall` command to The Lounge / Lexis. Emits a `/me` ACTION for
every user in the channel except yourself, each with a randomly-chosen absurd
weapon. Sends are staggered (~650 ms apart) to stay polite with IRCd flood
protection; oversized channels are shuffled and capped at 25 targets.

## Install (Lexis / The Lounge v4.x)

### Option A — local symlink (fastest for dev)

```bash
cd /var/opt/thelounge/packages     # or wherever your Lexis THELOUNGE_HOME lives
mkdir -p node_modules
ln -s /path/to/thelounge-plugin-slapall node_modules/thelounge-plugin-slapall
```

Then restart Lexis.

### Option B — tarball install

```bash
cd /path/to/thelounge-plugin-slapall
npm pack
thelounge install ./thelounge-plugin-slapall-1.0.0.tgz
```

### Option C — drop-in copy

```bash
cp -r thelounge-plugin-slapall \
  /var/opt/thelounge/packages/node_modules/thelounge-plugin-slapall
```

Then restart Lexis. The plugin registers its command on server start via the
`onServerStart` hook, so a restart is required after install or edits.

## Usage

In any channel:

```
/slapall
```

For a themed massacre, pass your own weapon phrase:

```
/slapall freshly laminated copy of RFC 1459
/slapall handful of thumbtacks
```

Not allowed in lobbies, queries, or specials — channels only.

## Requirements

- The Lounge v4.x (Lexis fork supported)
- Server must advertise IRCv3 `echo-message` for you to see your own slaps
  locally. Cathexis IRCd ships with this on.

## Tuning

Edit `index.js`:

| Constant        | Default | Purpose                                         |
| --------------- | ------- | ----------------------------------------------- |
| `STEP_MS`       | `650`   | ms between ACTION sends. Lower = faster + riskier. |
| `MAX_TARGETS`   | `25`    | Hard cap per invocation to avoid ExcessFlood.   |
| `WEAPONS`       | array   | Add your own. One entry per line, no article.   |

Weapons auto-gain an "a"/"an" article at runtime based on the first letter, so
don't prefix entries with "a" or "an" yourself.

## License

MIT
