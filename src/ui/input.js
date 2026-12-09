// Arrastar (mouse ou toque) e roda do mouse rolam o prédio; toque curto escolhe a vaga.
export function bindInput(canvas, { getScale, onScroll, onTap }) {
  let down = null;
  canvas.addEventListener('pointerdown', (e) => {
    canvas.setPointerCapture(e.pointerId);
    down = { x: e.clientX, y: e.clientY, last: e.clientY, moved: false };
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!down) return;
    if (Math.abs(e.clientY - down.y) + Math.abs(e.clientX - down.x) > 6) down.moved = true;
    if (down.moved) onScroll((e.clientY - down.last) / getScale());
    down.last = e.clientY;
  });
  const end = (e) => {
    if (down && !down.moved && e.type === 'pointerup') {
      const r = canvas.getBoundingClientRect();
      onTap((e.clientX - r.left) / getScale(), (e.clientY - r.top) / getScale());
    }
    down = null;
  };
  canvas.addEventListener('pointerup', end);
  canvas.addEventListener('pointercancel', end);
  canvas.addEventListener('wheel', (e) => { e.preventDefault(); onScroll(-e.deltaY / getScale()); }, { passive: false });
}
