# Design

One idea: a slider you want to grab.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/dark-400.png">
  <img src="docs/images/light-400.png" alt="The popup at 400%" width="344">
</picture>

- **The slider is the hero.** A thick track and a large handle that lifts under the pointer. The whole track can be pressed.
  A real range input lies invisibly on top, so the keyboard and screen readers work.
- **Louder is hotter.** One gradient spans the track, from amber to crimson. Raising the volume uncovers it; it never
  stretches. It is the only strong colour in the popup.
- **Motion has a cause.** A press makes the handle glide on a spring; while dragging it sticks to the pointer. The sound of
  the tab moves inside the track. Nothing waits: the volume changes at once and the picture catches up.
- **Forgiving.** The marks pull gently while dragging, 100% the most. Mute remembers where it was.
- **The number is large** and uses tabular figures so it doesn't jump.
- **Reduced motion** jumps straight to the result and keeps the sound still.
- **Words** are plain and few. No emoji.

**The logo** is a speaker split by a lightning bolt: volume, boosted. The gap between them keeps it readable at 16 px, on
light and dark. It has no container.

`npm run brand` draws the icons from `assets/mark.svg`. `npm run shots` takes the still pictures and `npm run demo`
films the animation in the README.
