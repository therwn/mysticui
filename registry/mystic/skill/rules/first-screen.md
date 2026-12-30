# The first screen

Work it out before the page.

- **Understood in a second.** Picture and title together say what is offered. Show what everybody knows from this kind of product: its screen, the thing itself, the work it makes. No riddle, no play on words, no rare object.
- **One idea.** It comes from what the product does or is made of, and the picture, the movement and the page below all use it.
- **Choose from three.** Write down three that fit, each with what one would see and what would move. Take what shows the most of the product.

| What carries the screen | It fits | What one sees |
|---|---|---|
| The product at work | Software, and any service with a screen | Its real interface, large, doing one job after the other |
| An object | What one owns or holds: a device, a bottle, a card | One to five pieces in real material and light |
| A photograph or a film | Food, travel, places, people | It fills the window and has a calm part for the words |
| The name | A studio, a festival, a brand with a short name | Letters as wide as the window, and one material that acts on them, such as glass or light |
| The works | A studio, a shop, a maker | The works themselves, large and close together. Two or three move |
| A system of shapes | What cannot be seen, such as data or networks | A few simple shapes with one rule that change their form |

- **Real material.** An interface from the components with real data, a photograph, a film, a render or a scene drawn live. A landscape or a thing put together from SVG shapes looks like clip art. If you cannot make a picture, take a direction that needs none.
- **The product at work.** Show three to five cases with names, amounts and times, each to its end and slow enough to read along. One can press a case. The window keeps its size.
- **An object.** It has thickness, a large soft light, and shadows where its parts lie above each other. It leans a few degrees towards the pointer, on a spring, and what one picks beside it comes forward. Simple bodies, cloth and glass can be drawn live with WebGL, all else is a photograph or a render.
- **Draw it live.** What follows the hand is drawn anew each time, never a row of still pictures, which jump.
- **The ground.** One strong color, two or three colors that lie close to each other, or one moving material such as cloth, calm where the words lie. Measure the contrast at its brightest place. Not: a gradient from purple to pink, glowing clouds, a grid that fades out, floating particles.
- **Four things to read.** The navigation, the title, one line and the main action, with a second action beside it at most. The title says in four to ten words what one gets. The words never wait for the scene.
- **Eye level.** The picture decides where things stand: words in its calm part, a panel where it is empty. Title and panel begin on one line. Their middle lies a little above that of the window, at 38 to 46%, with 96px or more below the words of the navigation, on a phone 32px, also for words in the picture. What lies below the title counts with it. In a large window the picture grows too, or the space around it.
- **Words in the picture.** The title may be a part of it, such as letters on a sign, if it stays text and nothing passes before it.
- **A panel that answers.** A small panel with real data may lie on the picture, which shows what one picks in it.
- **It never stands still.** It opens in one or two seconds, and then goes on: the wheel turns, the next case comes in, the cloth flows. A story lasts at least 15 seconds before it begins again. What crosses the window has a calm curve of its own, not the spring. Nothing blinks or bounces. One press pauses the whole page, with a button at each scene that goes on. It rests out of sight, and with reduced motion one sees the finished picture.
- **Nothing in the way.** What swings, opens or passes never covers words, fields or buttons. Try each case.
- **Smooth from the start.** Compile shaders beside the page, with `KHR_parallel_shader_compile`: ask for nothing but `COMPLETION_STATUS_KHR` until it is true, since `LINK_STATUS` stops the page for seconds, and show a still picture of the scene until then. A second scene starts less than a screen away. Draw soft things with gradients, not with blur. What never changes is a finished file, never calculated in the browser. What moves is drawn only while it changes and is in sight, and sizes are read when the window changes, not in each frame.
- **On a phone.** First words and action, then the picture, then the panel. The picture is cut or turned to fit, not made small.
- **Look at it.** Take pictures at the start, after two and six seconds, and on a phone. Is it clear without the words?
- **Measure it.** Run `scripts/measure-page.js`, also at mysticui.com/docs/measure-page.js, on every page of the site, at each size it names, until it finds nothing. Its `measurePage.pauses()` finds where the picture stands still for more than 50ms, over a full round of all that moves, in a new profile. `measurePage.moves()` names the sections in which nothing moves.
