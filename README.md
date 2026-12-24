# Koi Rally

A Pong-style arcade game played in a koi pond. Two swimming koi are the paddles, and they bat a floating yuzu across the water.

**[Play it in your browser](https://biocat1.github.io/koi-rally/)**

![A match in the Noon pond, with the settings panel on the right](screenshot.jpg)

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

- **Look:** four ponds, four balls and six koi
- **Match:** one or two players, three difficulty levels, and the winning score
- **Pond:** none, two or four lily pads, plus ball speed and koi length

"Surprise me" picks a random look. Your choices are saved in your browser.

## Run it locally

Download the repo and open `index.html`. There is nothing to install or build.

The whole game is in that one file, using plain JavaScript and a canvas. The fonts come from Google Fonts, so without a connection it falls back to your system's fonts.

To change how hard the computer plays, edit the `LEVEL` line in `index.html`. Each level lists its swim speed, its aiming error, and how much that error grows with each hit.
