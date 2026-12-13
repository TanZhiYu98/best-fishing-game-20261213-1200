# Lanternmere

[![make.fun fishing bounty](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/c/best-fishing-game-20261213-1200)
[![Live rank](https://make.fun/badge/best-fishing-game-20261213-1200/TanZhiYu98/best-fishing-game-20261213-1200/rank.svg)](https://make.fun/c/best-fishing-game-20261213-1200)
[![Live reward](https://make.fun/badge/best-fishing-game-20261213-1200/TanZhiYu98/best-fishing-game-20261213-1200/reward.svg)](https://make.fun/c/best-fishing-game-20261213-1200)

You have seven days on a highland tarn to earn the Lantern Skiff. Watch the float for a full dunk, ease off when a fish runs, then wind in as it tires. Keep your best catches for the evening sale. Releasing a fish improves the odds of finding rare fish at that spot. Spending marks on gear leaves your season earnings intact.

## Play

Use Node 22.18 or newer. Run `node tools/serveGame.mjs` and open [the lake](http://127.0.0.1:8080/) in a desktop browser. No install or build is needed.

| Action | Controls |
| --- | --- |
| Choose a spot or buy gear | Click, or Tab then Enter |
| Cast | Hold Space or the left mouse button, then let go |
| Strike and reel | Press on a bite, hold to wind, release to ease |
| Cancel | Backspace or right click |
| Keep, release, swap | K, R, S |
| Bait | 1–4 for worm, dough, spinner, grub |
| Chart, journal, pause | M, J, P or Escape |
| Fullscreen | F |

The chart forecasts the deepest water you can reach with your current bait. Changing banks takes 40 minutes. Wait through the night on the chart to close the day early, or fish until 23:00. The shop equips each purchase immediately. A cast spends bait when the float hits the water.

The Willow Rod reaches 18 m. A spinner can get it past the 20 m drop at Ferry Pilings. For the 24 m drop in Black Channel, try Ashwood or Heronbone. A full creel lets you trade out the lowest-value fish.

## Verify

Run `node --test tests/*.test.mjs` from this directory. Use `node tools/captureShots.mjs` to reproduce the screenshots in Chrome. Set `CHROME_BIN` to its executable if needed. Run `MAKEFUN_OUTPUT_DIR=out node main.ts` to generate the dossier.

For a fixed opening, add `?seed=7` to the game URL. The staged views in `shots.json` freeze on load. In the browser console, `window.render_game_to_text()` returns the current snapshot. Calling `window.advanceTime(500)` takes over from automatic playback and runs 30 ticks. Reload to return to live play.

The balance suite uses 400 seeded fights per species and policy at 5 m, with 9 m for the sturgeon drill. The economy suite compares a short 2 m cast with each accessible drop-off and plays out complete days, including travel and lost fish. The full-gear day starts with all baits available. The season trials buy permanent upgrades from actual sales.

Released under the [MIT license](LICENSE).
