# The first screen

Work it out before the page below it.

- **Understood in a second.** Picture and title together say what is offered. Show what everybody knows from this kind of product: its screen, the thing itself, the work it makes. No riddle, no play on words, no rare object.
- **One idea.** It comes from what the product does or is made of, and the picture, the movement and the page below all use it.
- **Choose from three.** Write down three of these that fit, each with a sentence on what one would see and what would move. Take the one that shows the most of the product.

| What carries the screen | It fits | What one sees |
|---|---|---|
| The product at work | Software, and any service with a screen | Its real interface, large, doing one job after the other |
| An object | What one owns or holds: a device, a bottle, a card | One to five pieces in real material and light |
| A photograph or a film | Food, travel, places, people | It fills the window and has a calm part for the words |
| The name | A studio, a festival, a brand with a short name | Letters as wide as the window, and one material that acts on them, such as glass or light |
| The works | A studio, a shop, a maker | The works themselves, large and close together. Two or three of them move |
| A system of shapes | What cannot be seen, such as data or networks | A few simple shapes with one rule that change their form |

- **Real material.** An interface from the components with real data, a photograph, a film, a render or a scene that is drawn live. A landscape or a thing put together from SVG shapes looks like clip art. If a picture is missing and you cannot make one, take a direction that needs none.
- **The product at work.** Show three to five different cases with names, amounts and times, each from beginning to end and slow enough to read along. One can press a case. The window keeps its size.
- **An object.** It has thickness, a large soft light, and shadows where its parts lie above each other. It leans a few degrees towards the pointer, on a spring, and what one picks beside it comes forward. Simple bodies, cloth and glass can be drawn live with WebGL, for anything else use a photograph or a render.
- **Draw it live.** What follows the hand is drawn anew for each picture of the screen, never shown as a row of still pictures, which jump.
- **The ground.** One strong color, two or three colors that lie close to each other, or one moving material such as cloth, calm where the words lie. Measure the contrast at its brightest place. Not: a gradient from purple to pink, glowing clouds, a grid that fades out, floating particles.
- **Four things to read.** A navigation without a box (Header has one, so build it yourself), the title, one line and the main action, with a second action beside it at most. The title says in four to ten words what one gets, and stands above the picture or low at the left. It keeps 48 to 96px from the navigation, on a phone 32px or more. The words are there at once and never wait for the scene.
- **A panel that answers.** A small panel with real data may lie on the picture. What one picks in it, the picture shows.
- **It never stands still.** It opens in one or two seconds, and then goes on: the wheel turns, the next case comes in, the cloth flows. What only moves after a press looks like a photograph. A story lasts at least 15 seconds before it begins again. What crosses the window has a calm curve of its own, not the spring. Nothing blinks or bounces. One press pauses the whole page, with a button at each scene that goes on. It rests out of sight, and with reduced motion one sees the finished picture.
- **Nothing in the way.** What swings, opens or passes never covers words, fields or buttons. Try each case.
- **Smooth from the start.** Compile shaders beside the page, and ask with `KHR_parallel_shader_compile` whether they are ready. A second scene further down starts when it is less than a screen away. Draw soft things with gradients, not with a blur filter.
- **On a phone.** First the words and the action, then the picture, then the panel. The picture is cut or turned to fit, not made small.
- **Look at it.** Take pictures at the start, after two seconds, after six and on a phone. Is it still clear without the words?
