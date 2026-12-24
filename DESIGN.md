# Design

One idea: a crescendo. Bars that grow from left to right are the logo, the slider and the picture of the sound.

- **The slider is the hero.** A real range input lies invisibly over the bars, so the keyboard and screen readers work.
- **Motion has a cause.** The playhead is a spring that chases the chosen volume. Bars under it follow the sound. Nothing
  moves for decoration, and nothing waits: the volume changes at once and the picture catches up.
- **One accent**, orange, for what is on. Everything else is neutral. Light and dark follow the system.
- **Numbers** use tabular figures so they don't jump.
- **Reduced motion** jumps straight to the result.
- **Words** are plain and short. No emoji.

Avoid: gradients, glows, speaker clip art, badges, more than one row of controls.

`npm run brand` draws the icons from `assets/mark.svg`. `npm run shots` takes the pictures in `docs/images`.
