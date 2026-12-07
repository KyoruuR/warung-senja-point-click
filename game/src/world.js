// Warung Senja — the scene's state and its puzzle logic. One room, one story:
// Raka, a night-bus traveller, helps Mbah Sari brew the legendary Kopi Senja.
// Five steps, each remembered by the old woman, whose lines change with what the
// player has already done. Clicking a hotspot with the right inventory item
// selected uses it; clicking with nothing (or the wrong thing) selected asks,
// looks, or hints instead. Nothing here draws anything: render.js paints this.

import { DIALOGUE, HOTSPOTS, ITEMS, OBJECTIVE_INTRO, STEPS } from './config.js';

export function createWorld(seed) {
  const state = {
    seed,
    screen: 'title', // title | play | win
    time: 0,
    flags: {
      matchesFound: false,
      lanternLit: false,
      sugarFound: false,
      beansGot: false,
      brewed: false,
      served: false,
      metMbah: false,
      catPetted: false,
    },
    /** Item ids in the inventory strip, in order. */
    inventory: ['coin', 'letter'],
    selected: null, // the selected inventory item id, or null
    dialogue: DIALOGUE.intro,
    dialogueFrom: 'Narator',
    /** Recent events, newest first, for the little log under the objective. */
    log: ['Malam turun. Warung Senja masih buka.'],
    stepsDone: 0,
    score: 0,
    moves: 0,
    startedAt: 0,
    wonAt: 0,
    hovered: null, // hotspot id under the mouse, or null
    hoveredItem: null, // inventory item id under the mouse, or null
    /** A short-lived sparkle at a point, for feedback on a successful use. */
    sparkle: null, // {x, y, t}
    catBlink: 0,
  };

  function completeStep(id) {
    const step = STEPS.find((s) => s.id === id);
    if (!step) return;
    state.stepsDone += 1;
    state.score += step.points;
    state.log.unshift(step.label);
    if (state.log.length > 4) state.log.length = 4;
  }

  function say(text, from) {
    state.dialogue = text;
    state.dialogueFrom = from || 'Narator';
  }

  function give(itemId) {
    if (!state.inventory.includes(itemId)) state.inventory.push(itemId);
  }

  function take(itemId) {
    state.inventory = state.inventory.filter((id) => id !== itemId);
    if (state.selected === itemId) state.selected = null;
  }

  function has(itemId) {
    return state.inventory.includes(itemId);
  }

  function sparkAt(x, y) {
    state.sparkle = { x, y, t: 0 };
  }

  function hotspotAt(x, y) {
    for (const h of HOTSPOTS) {
      if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) return h;
    }
    return null;
  }

  /** Inventory slot rectangles, in the same order as state.inventory. */
  function inventorySlots() {
    const slots = [];
    const slotW = 86;
    const slotH = 62;
    const gap = 10;
    const total = state.inventory.length * slotW + (state.inventory.length - 1) * gap;
    let x = 640 - total / 2;
    const y = 640;
    for (const id of state.inventory) {
      slots.push({ id, x, y, w: slotW, h: slotH });
      x += slotW + gap;
    }
    return slots;
  }

  function inventoryAt(x, y) {
    for (const slot of inventorySlots()) {
      if (x >= slot.x && x <= slot.x + slot.w && y >= slot.y && y <= slot.y + slot.h) return slot;
    }
    return null;
  }

  function objective() {
    if (state.screen === 'win') return 'Kopi Senja tersaji. Warung ini kini milikmu juga.';
    if (!state.flags.matchesFound) return 'Cari korek api — Mbah bilang ada di laci kayu.';
    if (!state.flags.lanternLit) return 'Nyalakan lentera dengan korek api.';
    if (!state.flags.beansGot) return 'Tukar koin tembagamu dengan biji kopi Mbah Sari.';
    if (!state.flags.sugarFound) return 'Ambil gula aren dari rak yang kini diterangi lentera.';
    if (!state.flags.brewed) return 'Seduh Kopi Senja: biji kopi + gula aren ke dalam ketel.';
    return 'Sajikan Kopi Senja untuk Mbah Sari.';
  }

  /** What happens when the player clicks a hotspot, with the selected item (if any). */
  function clickHotspot(id, audio) {
    state.moves += 1;
    const f = state.flags;
    const used = state.selected;
    const spot = HOTSPOTS.find((h) => h.id === id);
    if (spot) sparkAt(spot.x + spot.w / 2, spot.y + spot.h / 2);

    if (id === 'drawer') {
      if (used) { say(DIALOGUE.wrongItem); return; }
      if (!f.matchesFound) {
        f.matchesFound = true;
        give('matches');
        completeStep('matches');
        say(DIALOGUE.drawerEmpty, 'Raka');
        audio.pickup();
      } else {
        say(DIALOGUE.drawerAgain, 'Raka');
      }
      return;
    }

    if (id === 'lantern') {
      if (used === 'matches') {
        if (!f.lanternLit) {
          f.lanternLit = true;
          take('matches');
          completeStep('lantern');
          say(DIALOGUE.lanternLit, 'Raka');
          audio.light();
        } else say(DIALOGUE.lanternAlready, 'Raka');
      } else if (used) {
        say(DIALOGUE.wrongItem);
      } else if (!f.lanternLit) {
        say(DIALOGUE.lanternDark, 'Raka');
      } else {
        say(DIALOGUE.lanternAlready, 'Raka');
      }
      return;
    }

    if (id === 'shelf') {
      if (used) { say(DIALOGUE.wrongItem); return; }
      if (!f.lanternLit) {
        say(DIALOGUE.shelfDark, 'Raka');
      } else if (!f.sugarFound) {
        f.sugarFound = true;
        give('sugar');
        say(DIALOGUE.shelfSugar, 'Raka');
        audio.pickup();
      } else {
        say(DIALOGUE.shelfAgain, 'Raka');
      }
      return;
    }

    if (id === 'mbah') {
      if (used === 'coin' && !f.beansGot) {
        f.beansGot = true;
        take('coin');
        give('beans');
        completeStep('beans');
        say(DIALOGUE.mbahCoin, 'Mbah Sari');
        audio.chime();
        return;
      }
      if (used === 'coffee') {
        f.served = true;
        take('coffee');
        completeStep('serve');
        state.screen = 'win';
        state.wonAt = state.time;
        say(DIALOGUE.mbahWin, 'Mbah Sari');
        audio.win();
        return;
      }
      if (used) { say(DIALOGUE.useCoinElsewhere); return; }
      if (!f.metMbah) {
        f.metMbah = true;
        say(DIALOGUE.mbahFirst, 'Mbah Sari');
      } else if (!f.lanternLit) {
        say(DIALOGUE.mbahNoLantern, 'Mbah Sari');
      } else if (f.brewed) {
        say(DIALOGUE.mbahBrewed, 'Mbah Sari');
      } else if (f.beansGot) {
        say(DIALOGUE.mbahBeans, 'Mbah Sari');
      } else {
        say(DIALOGUE.mbahFirst, 'Mbah Sari');
      }
      return;
    }

    if (id === 'kettle') {
      if (used === 'beans' && !f.brewed) {
        if (!f.sugarFound) {
          say(DIALOGUE.kettleBeans, 'Raka');
          return;
        }
        f.brewed = true;
        take('beans');
        take('sugar');
        give('coffee');
        completeStep('brew');
        say(DIALOGUE.kettleBrew, 'Raka');
        audio.pour();
        return;
      }
      if (used === 'sugar' && !f.brewed) {
        say(DIALOGUE.kettleBeans, 'Raka');
        return;
      }
      if (used) { say(DIALOGUE.wrongItem); return; }
      if (f.brewed) say(DIALOGUE.kettleDone, 'Raka');
      else say(DIALOGUE.kettleEmpty, 'Raka');
      return;
    }

    if (id === 'cat') {
      if (used) { say(DIALOGUE.wrongItem); return; }
      state.catBlink = 1;
      if (!f.catPetted) {
        f.catPetted = true;
        say(DIALOGUE.catMeow, 'Kucing Oren');
      } else {
        say(DIALOGUE.catAgain, 'Kucing Oren');
      }
      audio.meow();
      return;
    }

    if (id === 'door') {
      if (used) { say(DIALOGUE.wrongItem); return; }
      say(DIALOGUE.doorLocked, 'Mbah Sari');
      return;
    }
  }

  /** Route one click in logical coordinates. Returns true when it did something. */
  function clickAt(x, y, audio) {
    if (state.screen === 'title') {
      state.screen = 'play';
      state.startedAt = state.time;
      say(DIALOGUE.intro, 'Narator');
      audio.click();
      return true;
    }
    if (state.screen === 'win') return false;
    const slot = inventoryAt(x, y);
    if (slot) {
      state.selected = state.selected === slot.id ? null : slot.id;
      const item = ITEMS[slot.id];
      say(item.hint, item.name);
      audio.click();
      return true;
    }
    const spot = hotspotAt(x, y);
    if (spot) {
      clickHotspot(spot.id, audio);
      return true;
    }
    state.selected = null;
    say(DIALOGUE.hint);
    return true;
  }

  function update(dt) {
    state.time += dt;
    if (state.sparkle) {
      state.sparkle.t += dt;
      if (state.sparkle.t > 0.9) state.sparkle = null;
    }
    if (state.catBlink > 0) state.catBlink = Math.max(0, state.catBlink - dt * 0.7);
  }

  function reset() {
    const fresh = createWorld(state.seed);
    Object.assign(state, fresh);
  }

  return {
    state,
    clickAt,
    clickHotspot,
    hotspotAt,
    inventoryAt,
    inventorySlots,
    objective,
    say,
    update,
    reset,
    itemName(id) {
      return ITEMS[id] ? ITEMS[id].name : id;
    },
    itemShort(id) {
      return ITEMS[id] ? ITEMS[id].short : id;
    },
    itemColor(id) {
      return ITEMS[id] ? ITEMS[id].color : '#888888';
    },
  };
}

export { DIALOGUE, HOTSPOTS, ITEMS, OBJECTIVE_INTRO, STEPS };
