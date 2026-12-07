// Keyboard and pointer input for a point and click game. The canvas is scaled to
// the window, so every pointer position is mapped back into the fixed 1280x720
// logical field before the game sees it. Clicks are queued as one-shot events so
// a click between two frames is never lost; hover is live, and the cursor style
// follows what is under the pointer.

export const ACTION_CONFIRM = 1;
export const ACTION_RESTART = 2;

const RESTART = new Set(['KeyR']);
const CONFIRM = new Set(['Space', 'Enter']);

export function createInput(canvas, field) {
  let mouseX = -1;
  let mouseY = -1;
  let mouseDown = false;
  let mouseMoved = false;
  let actions = 0;
  /** Queued clicks, in logical coordinates, oldest first. */
  const clicks = [];

  function toLogical(event) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = field.width / rect.width;
    const scaleY = field.height / rect.height;
    return {
      x: (event.clientX - rect.left) * scaleX,
      y: (event.clientY - rect.top) * scaleY,
    };
  }

  canvas.addEventListener('pointermove', (event) => {
    const p = toLogical(event);
    mouseX = p.x;
    mouseY = p.y;
    mouseMoved = true;
  });
  canvas.addEventListener('pointerdown', (event) => {
    const p = toLogical(event);
    mouseX = p.x;
    mouseY = p.y;
    mouseDown = true;
    clicks.push(p);
  });
  canvas.addEventListener('pointerup', () => {
    mouseDown = false;
  });
  canvas.addEventListener('pointerleave', () => {
    mouseX = -1;
    mouseY = -1;
    mouseDown = false;
  });

  window.addEventListener('keydown', (event) => {
    if (RESTART.has(event.code)) {
      if (!event.repeat) actions |= ACTION_RESTART;
    } else if (CONFIRM.has(event.code)) {
      if (!event.repeat) actions |= ACTION_CONFIRM;
    } else return;
    event.preventDefault();
  });
  window.addEventListener('blur', () => {
    mouseDown = false;
  });

  return {
    mouse() {
      return { x: mouseX, y: mouseY, down: mouseDown };
    },
    /** True once the pointer has moved: before that, a scripted scene's own
     * hover is what the screen shows. */
    moved() {
      return mouseMoved;
    },
    /** The one-shot key presses since the last call, as ACTION_* flags. */
    takeActions() {
      const taken = actions;
      actions = 0;
      return taken;
    },
    /** Take and clear the queued clicks. */
    takeClicks() {
      if (clicks.length === 0) return [];
      return clicks.splice(0, clicks.length);
    },
  };
}
