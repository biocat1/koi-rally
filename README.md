# Koi Rally

A Pong-style arcade game played in a koi pond. Two swimming koi are the paddles, and they bat a floating yuzu across the water.

**[Play it in your browser](https://biocat1.github.io/koi-rally/)**

![A match in the Noon pond, with the settings panel on the right](screenshot.jpg)

## Android app

The app is the same game, full screen, and works without a connection. It needs Android 8 or later.

<img src="screenshot-phone.jpg" width="240" alt="A match on a phone, with one koi at each end of the pond">

1. On your phone, download **[koi-rally.apk](https://github.com/biocat1/koi-rally/releases/latest/download/koi-rally.apk)**.
2. Open the download. If Android asks, allow your browser to install apps.
3. Tap **Install**.

To update, do the same again. The new version installs over the old one and keeps your settings. If you have the test version, uninstall it first.

## How to play

Get the ball past the other koi to score. The first to 5, 7 or 11 points wins.

- The ball speeds up with every hit.
- Hitting it near your koi's head or tail sends it off at a sharper angle.
- Lily pads drift around the pond and bounce the ball.
- Against the computer, long rallies help you: its aim gets looser with each hit.

## Controls

| | Keyboard | Mouse | Touch |
|---|---|---|---|
| One player | W / S or ↑ / ↓ | Move over the pond | Drag on the pond |
| Two players, left koi | W / S | | Drag, starting on the left half |
| Two players, right koi | ↑ / ↓ | | Drag, starting on the right half |

On an upright phone the pond turns on its side: the left koi moves to the bottom and the right koi to the top. A / D and ← / → work as well.

Space, P or Esc pauses and resumes. Space also starts a match.

## Settings

- **Look:** four ponds, four balls and six koi. Each pond has its own scenery: petals, falling leaves, fireflies or snow
- **Match:** one or two players, three difficulty levels, the winning score, and vibration on phones that have it
- **Pond:** none, two or four lily pads, plus ball speed and koi length

On an upright phone, tap **Customise** to slide the settings up. Tap the pond, or drag or flick the handle down, to close them.

"Surprise me" picks a random look. Your choices are saved in your browser, or in the app.

## Records

One-player matches keep your longest rally, your wins at each difficulty, and your winning streak. You'll find them under the match settings. Restarting a match doesn't count as a loss, and **Reset** leaves your records alone. If you change the difficulty during a match, a win counts for the easiest one you played. Lowering the winning score to end a match early doesn't count as a win.

## Run it locally

Download the repo and open `index.html`. There is nothing to install or build.

The whole game is in that one file, using plain JavaScript and a canvas. Its fonts are in `fonts/`, so it works without a connection.

To change how hard the computer plays, edit the `LEVEL` line in `index.html`. Each level lists its swim speed, its aiming error, and how much that error grows with each hit.

`npm test` runs the checks, and `npm run test:balance` plays simulated matches to confirm the difficulty levels. You need Node.js 24 or later, and `npm install` first.

### Build the Android app

`npm run apk` makes `dist/koi-rally.apk`. First:

1. Run `npm install`.
2. Install Android Studio with the Android 37 SDK, and open the `android` folder in it once.
3. Put your signing key's details in `.koi-rally/keystore.properties` in your home folder: `storeFile`, `storePassword`, `keyAlias` and `keyPassword`. Write the path with forward slashes, like `C:/Users/you/.koi-rally/key.jks`, and double any `\` in a password.

Raise `versionCode` and `versionName` in `android/app/build.gradle` for every release. Keep a backup of the key: without it, phones won't accept updates to the app.

`index.html` is the only copy of the game. The build adds two small scripts to it for the app, including `app/native.js`, which handles vibration, the Back button and keeping the screen on.
