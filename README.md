# EMBERLINE GP — Sunset Canyon Racer

An original pseudo-3D arcade racing game on a sunset desert-canyon circuit.
Segmented road with curves and hills, a seven-car rival pack, three laps, a
checkered finish line, lap/position HUD, a live speed readout and nitro.
All art is drawn in code on a canvas; the game loads no external assets and
makes no network requests.

## Run it

Open `game/index.html` in a desktop browser, or serve `game/` with any
static file server. Arrows / WASD drive, Shift fires nitro, Enter restarts
after the finish.

## Handing it in

```
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` (Node 22, standard library only) copies `game/` and
`screenshots/` into the output directory and writes `dossier.json`.
Screenshots are real renders of the game, staged deterministically with
`?shot=1`, `?shot=2` and `?shot=3`.

## License

MIT — see LICENSE.
