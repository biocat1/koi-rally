# Koi Rally: smoother settings panel and new features

## Context

Koi Rally 1.0.0 is live as a website and an Android app, both made from `index.html`. You want the settings panel ("dropdown") to move smoothly, and new features that suit the game. You picked **Dragon Gate, Pond treats, Pond visitors, Records, Unlockable koi and ponds, Livelier ponds** and **Water sounds**.

Why the panel feels jerky today:
- **Opening and closing:** `#stage` jumps from full height to 48% in one frame, while `#tray` slides for 0.25s. A flat gap shows between them. The jump also resizes the canvas and redraws every preview picture just as the slide starts.
- **Dragging:** the handle ignores your finger until 60px, then snaps shut.
- **Tabs:** they swap instantly and redraw all the pictures each time.

## Two releases

You try each one before anything is published. Pushing `main` changes the live site, so that waits for your yes too.

| Release | Contains |
|---|---|
| **1.1.0** | Smooth panel, Records, Livelier ponds, Water sounds |
| **1.2.0** | Pond treats, Pond visitors, Dragon Gate, Unlockables |

## 1.1.0

### 1. Smooth panel (phones)
- The canvas stays full size and is never resized by the panel. One value, `slide` (0 closed, 1 open), is eased in `frame()` and drives both the panel's `transform` and the pond's length `W`, so the pond's bottom edge and your koi ride up with the panel.
- Split `fit()`: canvas sizing and `scene()` run only on real size changes. A light `stretch()` sets `W`, `ball.x`, `ends`, `drift()` and `pace()` on each frame of the slide.
- The panel follows your finger when you drag the handle. On release it closes past a third of the way or on a quick downward flick, and otherwise springs back. A system-cancelled drag springs back.
- Start-screen buttons fade out and in. Tab content fades in over about 0.15s. `setTab()` redraws only pictures that haven't been drawn.
- Reduced motion: opens and closes at once. Keep today's double-tap guard, `inert`, focus and Back behaviour.

### 2. Records
- Longest rally, wins at each difficulty, current and best winning streak. One player only; restarting a match doesn't count.
- Saved under a separate key, `koi-rally-records`, checked on loading the way `clean()` does. **Reset** doesn't touch them.
- The match-over screen shows the longest rally and marks a new best. The full list sits at the end of the Match settings.

### 3. Livelier ponds
- Noon: drifting petals. Dusk: falling leaves. Moon: fireflies. Frost: snow.
- At most 24 at once, updated in `frame()`, not `step()`, with their own random numbers so play is unaffected. Off with reduced motion.

### 4. Water sounds
- Quiet flowing water during a match, plus soft splashes on hits and banks, all made in code beside `blip()`.
- Follows the sound button. Stops on pause and when the app is left.

## 1.2.0

### 5. Pond treats (Pond settings, On/Off, on by default)
- One at a time, first after about 8s of play, gone after 10s if missed. The koi that last hit the ball gets it.
- **Long koi:** 35% longer for 8s. **Calm water:** the ball loses the speed it built up. **Second yuzu:** another ball, which scores too; the next serve waits until both are gone.
- `ball` stays the main ball, and extras go in a list. The computer goes for whichever ball reaches it first.

### 6. Pond visitors (Pond settings, On/Off, on by default)
- One visit every 20 to 30s: a **duck** paddles across and bounces the ball, a **frog** kicks the ball off its lily pad and jumps to another (needs two pads), or a **current** bends the ball for 5s, shown by streaks.
- Take the bounce out of the lily-pad loop in `step()` so pads, duck and frog share it.

### 7. Dragon Gate
- New start-screen button. Five rivals, first to 5. Losing lets you retry the same rival, and progress is saved.

| Rival | Koi and pond | Style |
|---|---|---|
| Mochi | Tancho, Noon | Gentle |
| Goma | Bekko, Dusk | Fast but careless |
| Sora | Asagi, Frost | Steady |
| Kage | Showa, Moon | Hits with head and tail for sharp angles |
| Tatsu | Ogon, Dusk | Quick, accurate, faster ball |

- Rules are fixed for each rival, with treats and visitors off. Your own settings are never overwritten: the game reads the rules in force from `G`, which is `S` normally and `S` plus the rival's rules during a climb. The Match and Pond settings are disabled with a short note until you leave.

### 8. Unlockables
Everything available today stays unlocked.

| Unlock | How |
|---|---|
| Dragon koi (horns, long whiskers, mane) | Pass the Dragon Gate |
| Platinum koi | A 30-hit rally |
| Goshiki koi | Win on Hard |
| Kumonryu koi | Win five in a row |
| Sakura pond | Win 10 matches |
| Lantern pond | Beat Sora in Dragon Gate |

- Locked choices show a lock, and tapping one says how to earn it. "Surprise me" skips them, and `clean()` rejects them.

## Rules for the work

- Branch `feature/1.1`, then `feature/1.2`. I do the work here, with tests written first and one agent review before each release.
- With treats and visitors off, `step()` uses no extra random numbers, so Easy, Medium and Hard play exactly as now.
- The computer layout stays as it is, apart from the new settings, records and Dragon Gate button.
- The game stays in `index.html` with no new libraries or downloads. Keep its CRLF line endings.
- App versions: 1.1.0 is `versionCode 2`, 1.2.0 is `versionCode 3`, in `android/app/build.gradle`.
- Never read or print your key's password file.

**Files:** `index.html`, `tests/phone.test.js`, `tests/behaviour.test.js`, `tests/load.js`, new `tests/features.test.js`, `tests/balance.js`, `README.md`, `android/app/build.gradle`.

## Checking it works

- `npm test` and `npm run test:balance` pass. New balance checks: all five rivals get steadily harder, and Easy to Hard stay in order with treats and visitors on.
- Panel tests: the pond and panel edges match at every step of the slide; ball position and speed survive open, half-drag and close; drag, flick and cancel each do the right thing.
- In the browser at 375×812 and 412×915: open, drag and close with no gap, and measure frame times against 1.0.0. At 1280×800, confirm existing controls haven't moved.
- Build with `npm run apk` and install over 1.0.0 on your phone. Settings must survive, since this is the app's first real update. You check smoothness, sound and vibration there.
- After your yes: push, publish the release, download it back and compare. The README's link picks up the new version by itself.
