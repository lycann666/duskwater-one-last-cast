// Keyboard + mouse unified: hold = charge/reel, release = cast, tap = strike.
export function createInput(canvas, handlers) {
  const input = { held: false, lean: 0, keys: new Set(), mouseX: 640, mouseY: 360 };
  const toGame = (event) => {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (event.clientX - rect.left) / rect.width * 1280,
      y: (event.clientY - rect.top) / rect.height * 720,
    };
  };
  canvas.addEventListener('pointermove', (event) => {
    const p = toGame(event); input.mouseX = p.x; input.mouseY = p.y;
    handlers.onHover?.(p.x, p.y);
  });
  canvas.addEventListener('pointerdown', (event) => {
    const p = toGame(event); input.mouseX = p.x; input.mouseY = p.y;
    if (handlers.onPointerDown?.(p.x, p.y)) return;
    if (!input.held) { input.held = true; handlers.onPress?.(); }
  });
  window.addEventListener('pointerup', () => {
    if (input.held) { input.held = false; handlers.onRelease?.(); }
  });
  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    const key = event.key.toLowerCase();
    input.keys.add(key);
    if (key === ' ' || key === 'arrowup') {
      event.preventDefault();
      if (!input.held) { input.held = true; handlers.onPress?.(); }
    } else handlers.onKey?.(key, event);
    updateLean();
  });
  window.addEventListener('keyup', (event) => {
    const key = event.key.toLowerCase();
    input.keys.delete(key);
    if ((key === ' ' || key === 'arrowup') && input.held) { input.held = false; handlers.onRelease?.(); }
    updateLean();
  });
  function updateLean() {
    const left = input.keys.has('a') || input.keys.has('arrowleft');
    const right = input.keys.has('d') || input.keys.has('arrowright');
    input.lean = (right ? 1 : 0) - (left ? 1 : 0);
  }
  return input;
}
