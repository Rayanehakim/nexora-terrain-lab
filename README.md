# NEXORA Terrain Lab

## Demo\n\nStart the local server below. Compare the **40 m** and **80 m** views, then export each CSV. Which site has the steeper 90th-percentile slope at each resolution?

![Two terrain maps and slope statistics](demo-preview.png)

This project takes one question from Echo Void Atlas and makes it easy to check: if I look at the same two patches of ground on a coarser map, do I get the same answer about their slopes?

The demo compares equal-size windows near Erfoud, Morocco, and San Pedro de Atacama, Chile. Pick 40, 80 or 160 metres per grid cell. The two elevation maps, relief, median slope and 90th-percentile slope all update. The CSV button exports the displayed result.

## Run it
Requires Python 3 and Node 18+ for the local server and tests. No frontend packages or keys.

    python -m http.server 8000
    node --test terrain.test.mjs

Open http://localhost:8000/ while the server is running. The elevation grids are already bundled. To rebuild the grids, install Pillow and run `python fetch_terrain.py`.

## What the numbers mean
- Both windows span about 2.56 km × 2.56 km. The base grids bilinearly sample Mapzen/Tilezen Terrarium tiles at 40 m spacing. The source URLs and SHA-256 checksums are in `terrain.json`. The 40 m grid is a resampling choice, not a sensor accuracy claim.
- Coarser grids average 2×2 or 4×4 groups. Slopes use central differences in both directions, excluding the outermost cells. Relief is max elevation minus min elevation.
- This is a small experiment on two windows, not a conclusion about entire regions or a planetary-analogue site recommendation. The coarser grids are derived from the same inputs, not independent validation.

Data: [Mapzen / Tilezen Terrain Tiles](https://registry.opendata.aws/terrain-tiles/). No NASA endorsement implied.
