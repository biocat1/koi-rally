# Koi Rally for Android: design

Status: waiting for approval. Items marked **(call)** were not chosen by the owner. They are proposals and can be changed.

## Why

The owner wants Koi Rally as an Android app to play with friends. It is for them and people they know, not the public.

**It works if** a friend can open a link, install the app, and play a two-player match on one phone without help, with no internet, and without the phone's own gestures or buttons interrupting.

## Goals

- An app file (APK) that installs on Android 8 or later.
- A phone layout: full-screen pond in a match, with settings in a slide-up panel.
- One set of game code for the app and the website.

## Not included

- Play Store release
- Playing from separate phones
- Accounts, ads or tracking
- New game modes, or changes to physics or difficulty
- An iPhone app

## What would make it a failure

- Steering your koi switches apps, or triggers Back.
- The website breaks, or its computer layout changes.
- An update makes friends uninstall first and lose their settings.

## Approaches considered

| | What it is | Trade-off |
|---|---|---|
| Installable website | Friends tap Install in Chrome | Updates itself and needs no Android tools, but isn't an app file |
| **Android app around the game (chosen)** | The existing game inside a small Android app, using Capacitor | A real app file, and a start towards the Play Store. Needs Android Studio, and each update is a new file to install |
| Rebuild in a game engine | Godot or Unity | Redoes finished art and physics for no gain here |

The owner chose the app file. They also chose the slide-up panel over a separate settings page or picking everything on the start screen.

## Screens

### Start

The pond plays itself in the background, as it does now. In front: the title, **Play** and **Customise**, with the sound button in the top corner.

### Customise panel

Slides up from the bottom. The pond shrinks to fit above it, so both koi stay visible and every choice shows straight away.

| Tab **(call)** | Contents |
|---|---|
| Look | Pond, ball, both koi, Surprise me |
| Match | Players, difficulty, winning score, vibration |
| Pond | Lily pads, ball speed, koi length, Reset |

- It opens on Look. Longer tabs scroll inside the panel.
- Dragging it down, tapping the pond or pressing Back closes it, and returns to the screen it was opened from. **(call)**
- Reset restores every setting except sound, as it does now.
- The pond should resize once when the panel opens, not on every frame of the slide.
- Ball speed depends on pond length. After the panel closes mid-match, the ball must have the right speed and place for the full-size pond, even if speed was changed while it was shrunk.

### Match

- The pond fills the whole screen, and Android's status and navigation bars are hidden.
- Pause and sound stay on the centre line at each side, where they are now.
- The screen doesn't dim or lock during play.
- Two players hold the phone between them, one at each end. Each finger keeps the koi it started on, as now.

### Paused and match over

- Paused: **Resume**, **Restart**, **Customise**.
- Match over: **Play again**, **Customise**.
- Changing settings mid-match keeps the current rules: built-up ball speed survives, and lowering the winning score takes effect on Resume.

## Behaviour

**Back button or gesture (call)**

| Where | What Back does |
|---|---|
| In a match | Pauses |
| Panel open | Closes the panel |
| Start, paused or match over | Leaves the app. A paused match is still there on return, unless Android has closed the app |

**Android gestures.** Steering happens near the bottom edge, where swipes switch apps, and near the side edges, where swipes mean Back. In a match, a first swipe from any edge may show Android's bars but must not leave the app. This needs checking on a real phone.

**Camera cut-outs.** The water runs edge to edge, but koi, buttons and scores stay clear of cut-outs and rounded corners.

**Vibration (call).** A light buzz when a player's koi hits the ball, and a stronger one when either side scores. With one player, the computer's hits don't buzz. It is on by default, with an on/off choice in Match. The choice is hidden on devices that can't vibrate.

**Leaving mid-match.** Calls, app switching and locking the phone pause the match, as now.

**Offline.** Nothing loads from the internet. The two fonts ship with the game, along with their licence files, for the app and the website.

**Reduced motion.** The panel appears without sliding when the phone asks for less motion.

## Phones, tablets and the website

- The new layout applies to any upright screen up to 560 px wide, in the app or a browser. That is the size rule the game already uses.
- The app stays upright on phones.
- Larger screens keep today's layouts. Tablets work but get no special design. **(call)**
- The website stays at the same address, served from `index.html` at the top of `main`.

## App identity

- Name: Koi Rally
- Icon **(call)**: a Kohaku koi curled around a yuzu on teal water, in the game's own drawing style. The launch screen uses the same picture.
- App ID **(call)**: `io.github.biocat1.koirally`. Android treats a different ID as a different app, so this can't change after friends install it.
- First version: 1.0.0. Every release needs a higher internal version number.

## Sharing and updates

- Each version is a GitHub release with the file `koi-rally.apk`, so one "latest" link always works. **(call)** The repo is public, so anyone can download it.
- The README gets the link and short install steps, including allowing installs from the browser.
- **Signing key:** Android accepts an update only if it is signed with the same key as the installed version. The key stays outside the repo, and the owner sets its password and keeps a backup. If it is lost, friends must uninstall before updating.
- Publishing a release happens only when the owner says so.

## Constraints

- Capacitor 9 needs Node 24 or later (this PC has 26), Android Studio 2026.1.4 or later (not installed) and Android 8 or later on the phone.
- The game uses newer browser drawing features, so the app must show a clear "update Android System WebView" message on phones where they are missing, not a blank screen.
- Google is adding checks on apps installed outside the Play Store, with a worldwide rollout planned for 2027. Friends may then see extra steps, or the owner may need a free limited-distribution account.

## How it is put together

- `index.html` stays the only copy of the game. A small build step copies it and the fonts into the app, and that copy is never edited or committed.
- The Android project lives in the same repo.
- App-only features (vibration, Back, keeping the screen on) must do nothing harmful in a browser.
- The behaviour and difficulty checks written for the last round of fixes move into the repo, and must keep passing. **(call)**

## Checks before the first release

1. The behaviour and difficulty checks pass.
2. The website on a computer looks and plays as it does today.
3. On a real phone: a full one-player match and a full two-player match, steering along the bottom and side edges without leaving the app.
4. The app starts and plays in airplane mode, including the lettering.
5. Back does what the table says on every screen.
6. Installing a second version over the first keeps the settings.

## Left to the builder

- Which Capacitor add-ons to use, or small native code instead
- Exact spacing, slide timing and vibration strength
- How the layout code is arranged inside `index.html`
