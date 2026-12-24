# Koi Rally Android App Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Give Koi Rally a full-screen phone layout with a slide-up settings panel, then ship it as an offline Android app file for the owner and friends.

**Architecture:** `index.html` stays the only copy of the game and still runs as the website. Phone layout, panel and vibration are added there. A build script copies it into `www/`, adding two scripts that exist only in the app: Capacitor's runtime and `app/native.js`, which connects vibration, Back and screen-awake. Capacitor wraps `www/` in the Android project in `android/`.

**Tech Stack:** Plain JavaScript and canvas, `node:test`, Capacitor 9, Android Studio.

**Spec:** `docs/superpowers/specs/2026-12-24-android-app-design.md`

## Global Constraints

- Work on branch `feature/android-app`. Pushing, merging to `main` and publishing a release each need the owner's go-ahead. `main` is the live website.
- `index.html` has CRLF line endings in the working copy. Keep them.
- No build step, dependency or network request for the website. It is served from the top of `main`.
- The computer layout must not change: same controls, order and positions.
- No physics or difficulty changes. `npm run test:balance` must keep printing `ALL PASS`.
- Phone layout applies at `(max-width:560px) and (orientation:portrait)`, in the app and in browsers.
- App name `Koi Rally`, ID `io.github.biocat1.koirally`, version `1.0.0`, minimum Android 8 (API 26).
- Capacitor packages `^9`, Android Studio 2026.1.4 or later, Node 24 or later.
- Button and tab text, exactly: `Customise`, `Look`, `Match`, `Pond`, `Vibration`, `On`, `Off`.
- Never commit `www/`, `dist/`, `node_modules/`, keystores or passwords. Never read or print the owner's `keystore.properties`.

## Review Focus

1. **The screen changes shape with the panel open** (unfolding a phone, resizing a window): the panel closes and every setting is reachable in the wide layout. Test in Task 4.
2. **Back pressed twice quickly in a match:** the first pauses, the second leaves, and the score survives. Test in Task 4.
3. **Tapping the pond to close the panel:** it only closes the panel. It must not steer, resume or start a match. Test in Task 4.
4. **Settings saved before this update:** they load unchanged, with vibration on. Test in Task 5.
5. **Returning after a call or app switch:** the match is still paused, Android's bars are hidden again, and sound works after Resume. Checks in Tasks 6 and 8.

## Files

| File | Responsibility |
|---|---|
| `index.html` (modify) | The game, phone layout, panel, vibration calls |
| `fonts/` (create) | Three Latin font files and two licences |
| `tests/load.js`, `bot.js`, `balance.js`, `balance1.js`, `behaviour.test.js` (create) | Existing checks, moved in |
| `tests/phone.test.js`, `tests/native.test.js`, `tests/build.test.js` (create) | New checks |
| `app/native.js` (create) | The only code that talks to Android from JavaScript |
| `app/unsupported.html` (create) | Message for phones whose WebView is too old |
| `scripts/build-www.js`, `scripts/apk.js` (create) | Make `www/`; build and name the APK |
| `capacitor.config.json`, `package.json`, `.gitignore` (create) | Setup |
| `android/` (generate, then modify) | The Android project |
| `assets/` (create) | Icon and launch-screen artwork |

---

### Task 1: Bring the existing checks into the repo

**Files:** Create `package.json`, `.gitignore`, and the five existing files in `tests/`

**Interfaces:**
- Produces: `load(file, options) -> g`, with today's options `{width, height, seed}` plus:
  - `phone: boolean` (default false), the answer for the phone media query
  - `coarse: boolean` (default false), the answer for `(pointer:coarse)`
  - `insets: {top, bottom}` in px (default 0), returned as `paddingTop`/`paddingBottom` from a stubbed `getComputedStyle`
  - `saved: object|null`, returned from `localStorage` under `koi-rally`
  - `vibrate: function|undefined`, placed on a stubbed `navigator`
  - `koiApp: object|undefined`, placed on `window`
- Produces on `g`: everything returned today, plus `g.window`, `g.body` (with `classList`), getters `g.tall` and `g.ends`, and `g.resize({width, height, phone})`. `resize` updates the stubbed sizes, fires media-query `change` listeners, then the captured `ResizeObserver` callbacks.

- [ ] **Step 1:** Copy `load.js`, `bot.js`, `balance.js`, `balance1.js` and `behaviour.test.js` from `C:/Users/User/AppData/Local/Temp/claude/s/617238221616/scratchpad/checks/` to `tests/`. Do not copy `patch.js` or `original.html`.
- [ ] **Step 2:** Default the game path to `path.join(__dirname,'../index.html')` in `behaviour.test.js` and `balance.js`. `GAME` and the command-line argument still override it.
- [ ] **Step 3:** Extend `load.js` as listed above. `prefers-reduced-motion` keeps answering true. Until Task 3 adds them, `g.ends` returns `undefined`.
- [ ] **Step 4:** Create `package.json`: private, version `1.0.0`, scripts `"test": "node --test tests/*.test.js"` and `"test:balance": "node tests/balance.js"`. Create `.gitignore` with `node_modules/`, `www/`, `dist/`, `*.jks`, `*.keystore`, `keystore.properties`.
- [ ] **Step 5:** Run `npm test` (expect 8 pass, 0 fail) and `npm run test:balance` (expect `ALL PASS`).
- [ ] **Step 6:** Commit: `Move game checks into the repo`

### Task 2: Ship the fonts with the game

**Files:** Create `fonts/`; modify `index.html:8`; test `tests/build.test.js`

**Interfaces:**
- Produces: `fonts/dela-gothic-one.woff2`, `fonts/zen-maru-gothic-500.woff2`, `fonts/zen-maru-gothic-700.woff2`, `fonts/OFL-dela-gothic-one.txt`, `fonts/OFL-zen-maru-gothic.txt`

- [ ] **Step 1: Write the failing test**

```js
test('the game loads nothing from the internet',()=>{
  const html=fs.readFileSync('index.html','utf8');
  assert.doesNotMatch(html,/(?:src|href)="https?:|url\(["']?https?:/);
  const files=[...html.matchAll(/url\(["']?(fonts\/[^"')]+)/g)].map(m=>m[1]);
  assert.equal(files.length,3);
  for(const f of files)assert.equal(fs.readFileSync(f).subarray(0,4).toString(),'wOF2');
});
```

- [ ] **Step 2:** Run `npm test`. Expect this test to fail on the Google Fonts link.
- [ ] **Step 3:** Download the `latin` woff2 files that Google's stylesheet lists for the two families (Dela Gothic One 400, Zen Maru Gothic 500 and 700) when requested with a current Chrome user agent, and each family's `OFL.txt` from `google/fonts`. Do not use the full `.ttf` files, which are 2.5 to 3.8 MB each.
- [ ] **Step 4:** Replace the `<link>` with three `@font-face` rules using relative URLs and `font-display:swap`.
- [ ] **Step 5:** Run `npm test` (all pass). Open the page at computer size and compare the lettering with `screenshot.jpg`.
- [ ] **Step 6:** Commit: `Bundle fonts so the game works offline`

### Task 3: Full-screen pond on phones

**Files:** Modify `index.html` (viewport tag, `#stage` CSS, `fit()`, `step()`, `draw()`); test `tests/phone.test.js`

**Interfaces:**
- Produces in `index.html`:
  - `const PHONE = matchMedia('(max-width:560px) and (orientation:portrait)')`
  - `tall` is now `PHONE.matches`, not the pond's own shape, because the panel will make the pond wider than it is tall
  - `let ends = [near, far]`: each koi's distance in game units from its own end. It replaces every use of `PX` in `step()`, `draw()` and the `.keys` position
  - `fit()` calls `pace()` after `W` changes, once `ball.sp` is above 0

- [ ] **Step 1: Write the failing tests**

```js
const near=(a,b,e=.5)=>assert.ok(Math.abs(a-b)<e,`got ${a}, wanted ${b}`);
test('a phone pond stays upright when it is wider than tall',()=>{
  const g=load(F,{phone:true,width:412,height:380});
  assert.equal(g.tall,true);near(g.W,380/412*620);
});
test('koi keep clear of cut-outs',()=>{
  const g=load(F,{phone:true,width:412,height:915,insets:{top:40,bottom:24}}),u=620/412;
  near(g.ends[0],50+24*u);near(g.ends[1],50+40*u);
});
test('koi keep 12px clear of rounded corners without cut-outs',()=>{
  const g=load(F,{phone:true,width:412,height:915});near(g.ends[0],50+12*620/412);
});
test('computer layout keeps koi where they were',()=>{
  assert.deepEqual(load(F).ends,[50,50]);
});
test('ball place and speed survive a shrunk pond and a speed change',()=>{
  const g=rally(8,{phone:true,width:412,height:915}),{sp,vx,x}=g.ball,W=g.W;
  g.pause();g.resize({width:412,height:380,phone:true});speed(g,120);
  g.resize({width:412,height:915,phone:true});
  near(g.ball.x/g.W,x/W,.001);near(g.ball.sp,Math.min(sp*1.2,1250));near(g.ball.vx,vx*g.ball.sp/sp);
});
```

`rally(n, options)` and `speed(g, value)` are the helpers in `behaviour.test.js`. Move them to `tests/helpers.js` and use them from both files. `bot.js` must aim using `g.ends[0]` instead of 50.

- [ ] **Step 2:** Run `npm test`. Expect these five to fail.
- [ ] **Step 3:** Add `viewport-fit=cover` to the viewport tag. In the phone media query, make `#stage` `100dvh` tall and stop the page scrolling.
- [ ] **Step 4:** Implement the interface above. Read cut-outs from a hidden `#safe` element padded with `env(safe-area-inset-top)` and `env(safe-area-inset-bottom)`. On phones use at least 12px at each end, converted to game units. Elsewhere `ends` is `[50,50]`.
- [ ] **Step 5:** On phones, offset the menu sound button by the top inset.
- [ ] **Step 6:** Run `npm test` and `npm run test:balance`. Both pass.
- [ ] **Step 7:** Look at it at 412×915, 375×667 and 1280×800. On phones the pond fills the screen. The settings sit below it, out of reach, until Task 4. At 1280×800 nothing has moved.
- [ ] **Step 8:** Commit: `Fill the screen with the pond on phones`

### Task 4: Slide-up settings panel

**Files:** Modify `index.html` (`#over`, `#tray`, `show()`, option handlers); test `tests/phone.test.js`

**Interfaces:**
- Consumes: `PHONE`, `fit()`, `pause()`, `thumbs()`
- Produces:
  - `openPanel(): void`, `closePanel(): void`, `setTab(name: 'look'|'match'|'pond'): void`
  - `window.koi = { back(): boolean, pause(): void }`. `back()` closes an open panel or pauses a match and returns `true`; otherwise it returns `false` and changes nothing. Task 6 calls both.
  - Elements: `#custom` (Customise button), `#grip` (handle, labelled `Close settings`), `#tabs` holding `#t-look`, `#t-match`, `#t-pond`
  - While the panel is open, `body` has class `panel`. While it is closed on a phone, `#tray.inert` is `true`

| Tab | Shows |
|---|---|
| `look` | `f-pond`, `f-ball`, `f-koi0`, `f-koi1`, `mix` |
| `match` | `f-players`, `f-level`, `f-goal`, `f-buzz` (added in Task 5) |
| `pond` | `f-pads`, speed, length, `reset` |

- [ ] **Step 1: Write the failing tests**

```js
const phone=()=>load(F,{phone:true,width:412,height:915});
const open=g=>g.body.classList.contains('panel');
test('Customise opens on Look, and closing returns to the same screen',()=>{
  const g=phone();g.begin();g.score=[3,2];g.pause();g.el('custom').onclick();
  assert.ok(open(g));assert.equal(g.el('tray').dataset.tab,'look');
  assert.equal(g.el('tray').inert,false);assert.equal(g.el('over').hidden,true);
  g.window.koi.back();
  assert.ok(!open(g));assert.equal(g.mode,'pause');assert.equal(g.el('over').hidden,false);
  assert.equal(g.el('tray').inert,true);
});
test('Back twice in a match pauses, then leaves with the score intact',()=>{
  const g=phone();g.begin();g.score=[3,2];
  assert.equal(g.window.koi.back(),true);assert.equal(g.mode,'pause');
  assert.equal(g.window.koi.back(),false);assert.equal(g.mode,'pause');assert.deepEqual(g.score,[3,2]);
});
test('Back leaves from the start and match-over screens',()=>{
  const g=phone();assert.equal(g.window.koi.back(),false);assert.equal(g.mode,'menu');
});
test('tapping the pond only closes the panel',()=>{
  const g=phone();g.begin();g.pause();g.fish[0].to=null;g.el('custom').onclick();
  touch(g,'pointerdown',1,.5,.5);assert.ok(open(g));
  g.el('stage').fire('click',{target:{closest:()=>null}});
  assert.ok(!open(g));assert.equal(g.mode,'pause');assert.equal(g.fish[0].to,null);
});
test('changing to a wide screen closes the panel and frees the settings',()=>{
  const g=phone();g.el('custom').onclick();g.resize({width:900,height:800,phone:false});
  assert.ok(!open(g));assert.equal(g.el('tray').inert,false);
});
```

`touch` moves to `tests/helpers.js` too.

- [ ] **Step 2:** Run `npm test`. Expect these five to fail.
- [ ] **Step 3:** Add `#custom` to the button row as a `.go.alt`, and `#grip` and `#tabs` at the top of `#tray`. Show all three only in the phone media query. Give each existing setting a `data-tab` and hide other tabs with CSS. **Do not reorder or wrap the existing settings**, so the computer layout and its keyboard order stay the same.
- [ ] **Step 4:** Style the panel at the bottom of the screen, `52dvh` tall, scrolling inside, with bottom cut-out padding. With `body.panel`, the pond's height becomes `48dvh` in one step while the panel slides over 0.25s. The existing reduced-motion rule removes the slide. The pond's bottom inset is 0 while the panel is open.
- [ ] **Step 5:** Implement the functions. `setTab` and `openPanel` must call `thumbs()`, because pictures in a hidden tab have no size and are skipped. `openPanel` moves focus to `#grip`, and `closePanel` moves it to `#custom`.
- [ ] **Step 6:** Close the panel on the pond's `click`, not on `pointerdown`. Closing on touch-down would bring back Resume under the finger, and the same tap could press it. `#grip` closes on tap, and on a downward drag of more than 60px.
- [ ] **Step 7:** Run `npm test` and `npm run test:balance`. Both pass.
- [ ] **Step 8:** In a browser at 412×915 and 375×667: open the panel from start, pause and match over; try every tab; confirm both koi are visible above the panel and change as you choose. At 1280×800, compare the settings with the live website: identical.
- [ ] **Step 9:** Commit: `Add slide-up settings panel on phones`

### Task 5: Vibration

**Files:** Modify `index.html` (`DEF`, `GROUPS`, `#tray`, `step()`); test `tests/phone.test.js`

**Interfaces:**
- Consumes: optional `window.koiApp.buzz(kind)` from Task 6
- Produces: setting `S.buzz: 'on'|'off'` (default `'on'`), group `buzz: ['Vibration',[['on','On'],['off','Off']],2]`, and `buzz(kind: 'hit'|'point'): void`

- [ ] **Step 1: Write the failing tests**, each using a `koiApp` whose `buzz` records its argument, with `coarse:true`:

| Test name | Setup | Assertion |
|---|---|---|
| `your koi's hits buzz but the computer's do not` | one player, until each koi has hit once | record is `['hit']` |
| `both koi buzz with two players` | `players:'2'`, one hit each | record is `['hit','hit']` |
| `a point buzzes for either side` | ball sent past each end in turn | record is `['point','point']` |
| `Off means no vibration` | `S.buzz='off'`, one hit and one point | record is `[]` |
| `nothing buzzes on the start screen` | demo match until a hit | record is `[]` |
| `a browser phone uses its own vibration` | no `koiApp`, `vibrate` recorder, one hit | record is `[12]` |
| `the choice is hidden where vibration is impossible` | no `koiApp`, no `vibrate` | `g.el('f-buzz').hidden === true` |
| `the choice is hidden on a computer` | `vibrate` present, `coarse:false` | `g.el('f-buzz').hidden === true` |
| `older saved settings load with vibration on` | `saved:{pond:'moon',goal:'11'}` | `S.pond==='moon'`, `S.goal==='11'`, `S.buzz==='on'` |

- [ ] **Step 2:** Run `npm test`. Expect them to fail, except `nothing buzzes on the start screen`, which guards against a mistake in Step 3.
- [ ] **Step 3:** Implement. Vibration is available when the pointer is coarse and either `window.koiApp` or `navigator.vibrate` exists. In a browser, a hit is 12 ms and a point is 45 ms. Call it only while `mode` is `'play'`, before `finish()` changes the mode.
- [ ] **Step 4:** Run `npm test` and `npm run test:balance`. Both pass.
- [ ] **Step 5:** Commit: `Add vibration on hits and points`

**Owner checkpoint:** show the phone layout in the browser before any Android work. Fix what they raise first.

### Task 6: App copy of the game and its Android connections

**Files:** Create `app/native.js`, `app/unsupported.html`, `scripts/build-www.js`, `capacitor.config.json`; modify `index.html` (`show()`), `package.json`; test `tests/build.test.js`, `tests/native.test.js`

**Interfaces:**
- Consumes: `window.koi.back()`, `window.koi.pause()`
- Produces:
  - `buildWww(root: string, out: string): void`, exported from `scripts/build-www.js`, which runs it for `www/` when called directly
  - `window.koiApp = { buzz(kind: 'hit'|'point'): void, playing(on: boolean): void }`
  - `show()` calls `window.koiApp?.playing(mode === 'play')`

- [ ] **Step 1: Write the failing tests**
  - `build.test.js`, `the app copy adds only the app scripts`: build to a temporary folder. It holds `index.html`, `fonts/`, `capacitor.js`, `native.js` and `unsupported.html`. Removing the two added `<script>` tags from its `index.html` gives exactly the source `index.html`.
  - `native.test.js` runs `app/native.js` with a fake `Capacitor.registerPlugin(name)` that records calls, and asserts:

| Event | Expected call |
|---|---|
| Load | `SystemBars.hide()` |
| `koiApp.buzz('hit')` / `buzz('point')` | `Haptics.impact({style:'LIGHT'})` / `({style:'HEAVY'})` |
| `koiApp.playing(true)` / `playing(false)` | `KeepAwake.keepAwake()` / `allowSleep()` |
| `backButton`, `koi.back()` returns `true` | nothing further |
| `backButton`, `koi.back()` returns `false` | `App.minimizeApp()` |
| App `pause` | `koi.pause()` |
| App `resume` | `SystemBars.hide()` again, and `koi` is not resumed |
| Any plugin call rejects | no unhandled rejection |

- [ ] **Step 2:** Run `npm test`. Expect them to fail.
- [ ] **Step 3:** Run `npm install @capacitor/core@^9 @capacitor/android@^9 @capacitor/app@^9 @capacitor/haptics@^9 @capacitor-community/keep-awake@^9` and `npm install -D @capacitor/cli@^9 @capacitor/assets@^4`.
- [ ] **Step 4:** Implement `buildWww`. It empties `out`, copies the files, takes `capacitor.js` from `node_modules/@capacitor/core/dist/`, and inserts `<script src="capacitor.js"></script><script src="native.js"></script>` just before `</head>`. Plugins need this runtime because the game has no bundler.
- [ ] **Step 5:** Implement `app/native.js`. Use `minimizeApp`, not `exitApp`, so a paused match is still there on return. Hide the bars on every screen, not just in a match, so the pond doesn't jump when pausing.
- [ ] **Step 6:** Write `app/unsupported.html` in plain HTML with no script. Text: `Koi Rally needs a newer Android System WebView. Update "Android System WebView" and "Google Chrome" in the Play Store, then open the game again.`
- [ ] **Step 7:** Create `capacitor.config.json`:

```json
{
  "appId": "io.github.biocat1.koirally",
  "appName": "Koi Rally",
  "webDir": "www",
  "backgroundColor": "#2fb3ad",
  "server": { "errorPath": "unsupported.html" },
  "android": { "minWebViewVersion": 108 },
  "plugins": { "SystemBars": { "hidden": true, "initialViewportFitValueHint": "cover" } }
}
```

  108 is the first version with the `dvh` unit, the newest feature the layout uses.
- [ ] **Step 8:** Add the scripts `"build": "node scripts/build-www.js"` and `"sync": "npm run build && cap sync android"`. Run `npm test` and `npm run test:balance`. Both pass.
- [ ] **Step 9:** Commit: `Add app build and Android connections`

### Task 7: Android project, icon and signed app file

**Files:** Generate `android/`; modify `android/app/src/main/AndroidManifest.xml`, `MainActivity.java`, `android/app/build.gradle`; create `assets/`, `scripts/apk.js`

**Interfaces:**
- Consumes: `npm run sync`
- Produces: `npm run apk`, which writes `dist/koi-rally.apk`

**Needs the owner first:** Android Studio installed, with SDK platform 37. Suggest `D:\Android\Sdk` for the SDK, because C has less free space.

- [ ] **Step 1:** Run `npm run build`, then `npx cap add android`. Set `versionCode 1` and `versionName "1.0.0"`.
- [ ] **Step 2:** Set `android:screenOrientation="portrait"` on the activity. Android may ignore this on tablets, which is fine: they get the wide layout.
- [ ] **Step 3:** In `MainActivity.onCreate`, set the `WindowInsetsControllerCompat` behaviour to `BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE`. Capacitor hides the bars but doesn't set this. Without it, one swipe near an edge can go straight to Back or another app.
- [ ] **Step 4:** Draw the icon: a Kohaku koi curled around a yuzu on teal, using the game's colours (`#fff8ec`, `#e5431f`, `#ffe04a`, `#2fb3ad`). Keep the artwork in the middle 66% so round icons don't crop it. **Show the owner and get a yes before continuing.** Save `icon-only.png`, `icon-foreground.png`, `icon-background.png` (1024×1024) and `splash.png` (2732×2732) in `assets/`, then run `npx capacitor-assets generate --android`.
- [ ] **Step 5:** In `build.gradle`, read signing details from `%USERPROFILE%\.koi-rally\keystore.properties` (`storeFile`, `storePassword`, `keyAlias`, `keyPassword`). If the file is missing, release builds stop with a message naming that path. Debug builds still work.
- [ ] **Step 6:** **Owner step.** Give them the `keytool` command (it comes with Android Studio) and a blank `keystore.properties` to fill in. They choose the password, and back up both files somewhere other than this PC.
- [ ] **Step 7:** Write `scripts/apk.js`: sync, run Gradle's `assembleRelease`, copy the result to `dist/koi-rally.apk`, then run `apksigner verify`. It exits with an error if any part fails.
- [ ] **Step 8:** Run a debug build on an emulator. Expect: the icon and launch screen appear, the pond fills the screen with no Android bars, a match plays, and Back pauses.
- [ ] **Step 9:** Run `npm run apk`. Expect `dist/koi-rally.apk` to exist and `apksigner` to report it as verified.
- [ ] **Step 10:** Confirm `git status` shows no key, password, `www/` or `dist/`. Commit: `Add Android project, icon and signed build`

### Task 8: Real-phone checks

**Files:** Whatever the checks show needs fixing

**Needs the owner:** an Android phone, by USB or by copying the file across.

- [ ] **Step 1:** Install `dist/koi-rally.apk` and go through this list. Record each result with the phone model and Android version.

| Check | Pass means |
|---|---|
| One-player match, steering along the bottom and side edges | Never leaves the app or pauses by itself |
| Two-player match, one person at each end | Same, and each finger keeps its koi |
| Back in a match, with the panel open, paused, at the start | Pauses, closes the panel, leaves, leaves |
| Leave a match for another app, then return | Still paused, bars hidden, sound works after Resume |
| Airplane mode, fresh start | Starts, with the right lettering |
| Leave a match untouched for longer than the screen timeout | Screen stays on |
| Vibration on, then off | Buzzes, then doesn't |
| Koi at each end and corner | Not hidden by the camera or corners |

- [ ] **Step 2:** If edge swipes still trigger Back, add `setSystemGestureExclusionRects` covering the WebView's left and right edges in `MainActivity`, then repeat the first two checks.
- [ ] **Step 3:** Change some settings, raise the version to `1.0.1` and `versionCode 2`, build, and install over the top. The settings are kept. Then restore `1.0.0` and `1`. The phone must uninstall before going back to the lower number.
- [ ] **Step 4:** Open the page in a computer browser and compare it with the live website: same layout, and a match plays normally.
- [ ] **Step 5:** Commit any fixes, with a test where the fault was in `index.html` or `app/native.js`.

### Task 9: Share it

**Files:** Modify `README.md`

- [ ] **Step 1:** Add an **Android app** section with the link `https://github.com/biocat1/koi-rally/releases/latest/download/koi-rally.apk` and these steps: open the link on the phone, open the download, allow installs from the browser if asked, tap Install. Say that updates install over the old version and keep settings. Update **Settings** for the phone panel and vibration, and add `npm test` and `npm run apk` under **Run it locally**.
- [ ] **Step 2:** Run `npm test` and `npm run test:balance`. Both pass. Commit: `Document the Android app`
- [ ] **Step 3:** **Ask the owner** before merging to `main`, which also puts the phone layout on the website.
- [ ] **Step 4:** **Ask the owner** before publishing GitHub release `v1.0.0` with `dist/koi-rally.apk`. Afterwards, download it from the link in Step 1 and confirm it matches the local file.
