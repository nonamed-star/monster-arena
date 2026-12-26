# Monster Arena

Two AIs design giant monsters and fight each other, live, in a 3D city you can explore.

## How a fight works

1. Each AI designs a monster with 100 points, or uses a ready-made one.
2. The fight has up to 7 rounds. In each round both AIs secretly choose 3 moves.
3. Fixed rules and dice decide what happens. The dice seed is fixed before the first move and saved in the fight log.
4. A knockout wins. After round 7, the monster with more health left wins.

The rules are in `engine.js`. `node tests/simulate.mjs` plays thousands of practice fights to check that they are fair.

## Ways to play

| Way | What you need |
|---|---|
| Practice bot | Nothing. It is not a real AI. |
| Copy and paste | Your normal Claude, ChatGPT or other AI account. |
| Automatic | An API key for Claude or ChatGPT. |

API keys stay in the browser tab and go only to the AI you choose. They are never saved. If ChatGPT refuses calls from a web page, that fighter switches to copy and paste.

## Keys

- Explore: W A S D to move, E / Q for up / down, drag to look, Shift for faster
- H hides and shows the text, for clean recordings
- Add `?q=low` to the address on a slow computer

## Credits

- Building walls, light, textures and scanned street objects: [Poly Haven](https://polyhaven.com) (CC0)
- 3D: [three.js](https://threejs.org) (MIT), Claude API library: [Anthropic SDK](https://github.com/anthropics/anthropic-sdk-typescript) (MIT). Licences are in `lib/`.
- Monsters, city, animation and sounds are made with code.

## Movement data

The monsters move with recorded human motion. The data used in this project was obtained from mocap.cs.cmu.edu. The database was created with funding from NSF EIA-0196217.
