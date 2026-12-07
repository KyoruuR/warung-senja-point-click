// Deterministic screenshot scenes: ?shot=<name>&seed=1 drives the real world
// forward with a scripted sequence of clicks, so each screenshot is a real
// render of real play, not a mock-up. The scenes are named in shots.json.

import { DIALOGUE } from './config.js';

/** Apply a named scene to a fresh world. Returns true when the name is known. */
export function applyShot(world, name, audio) {
  const s = world.state;
  const silent = {
    click() {}, hover() {}, pickup() {}, light() {}, pour() {},
    meow() {}, chime() {}, win() {}, unlock() {},
  };
  const snd = audio || silent;

  if (name === 'start') {
    // Title screen over the painted scene: the cover.
    s.screen = 'title';
    return true;
  }
  if (name === 'play') {
    // Mid-play: the matches found, the lantern lit, sugar in hand, talking to
    // Mbah Sari about the coffee beans — inventory, dialogue and glow visible.
    s.screen = 'play';
    s.startedAt = 0;
    world.clickHotspot('drawer', snd);
    world.clickHotspot('lantern', snd);
    // Select the matches first: the lantern step needs them selected.
    s.selected = 'matches';
    world.clickHotspot('lantern', snd);
    s.selected = null;
    world.clickHotspot('shelf', snd);
    s.selected = 'coin';
    world.clickHotspot('mbah', snd);
    s.selected = null;
    s.hovered = { id: 'mbah', label: 'Mbah Sari', x: 800, y: 250, w: 150, h: 290 };
    world.say(DIALOGUE.mbahBeans, 'Mbah Sari');
    return true;
  }
  if (name === 'dialogue') {
    // Talking to Mbah Sari with the lantern still dark: her hint, the drawer
    // and the cat in frame, inventory holding coin and letter.
    s.screen = 'play';
    s.startedAt = 0;
    world.clickHotspot('mbah', snd);
    s.hovered = { id: 'drawer', label: 'Laci Kayu', x: 640, y: 495, w: 130, h: 55 };
    return true;
  }
  if (name === 'end') {
    // The win screen: every step done, coffee served, score shown.
    s.screen = 'play';
    s.startedAt = 0;
    world.clickHotspot('drawer', snd);
    s.selected = 'matches';
    world.clickHotspot('lantern', snd);
    s.selected = null;
    world.clickHotspot('shelf', snd);
    s.selected = 'coin';
    world.clickHotspot('mbah', snd);
    s.selected = null;
    s.selected = 'beans';
    world.clickHotspot('kettle', snd);
    s.selected = null;
    s.selected = 'coffee';
    world.clickHotspot('mbah', snd);
    s.selected = null;
    // A played-through game takes about three minutes.
    s.wonAt = 187;
    return true;
  }
  return false;
}
