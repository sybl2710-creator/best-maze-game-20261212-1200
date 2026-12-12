export class InputHandler {
  constructor(canvas) {
    this.canvas = canvas;
    this.keys = {};
    this.justPressed = {};
    this.mouse = { x: 0, y: 0, clicked: false, worldX: 0, worldY: 0 };
    this.listeners = [];

    window.addEventListener('keydown', (e) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' ', 'Space'].includes(e.key)) {
        e.preventDefault();
      }
      const code = e.key.toLowerCase();
      if (!this.keys[code]) {
        this.justPressed[code] = true;
      }
      this.keys[code] = true;
      this.keys[e.key] = true;
    });

    window.addEventListener('keyup', (e) => {
      const code = e.key.toLowerCase();
      this.keys[code] = false;
      this.keys[e.key] = false;
    });

    canvas.addEventListener('click', (e) => {
      const rect = canvas.getBoundingClientRect();
      const scaleX = canvas.width / rect.width;
      const scaleY = canvas.height / rect.height;
      this.mouse.x = (e.clientX - rect.left) * scaleX;
      this.mouse.y = (e.clientY - rect.top) * scaleY;
      this.mouse.clicked = true;

      for (const cb of this.listeners) {
        cb(this.mouse.x, this.mouse.y);
      }
    });
  }

  isDown(name) {
    return !!this.keys[name.toLowerCase()] || !!this.keys[name];
  }

  isPressed(name) {
    const val = !!this.justPressed[name.toLowerCase()] || !!this.justPressed[name];
    return val;
  }

  getMoveVector() {
    let dx = 0;
    let dy = 0;
    if (this.isDown('w') || this.isDown('arrowup')) dy -= 1;
    if (this.isDown('s') || this.isDown('arrowdown')) dy += 1;
    if (this.isDown('a') || this.isDown('arrowleft')) dx -= 1;
    if (this.isDown('d') || this.isDown('arrowright')) dx += 1;

    if (dx !== 0 && dy !== 0) {
      dx *= 0.7071;
      dy *= 0.7071;
    }
    return { dx, dy };
  }

  isDashPressed() {
    return this.isDown('shift');
  }

  onClick(callback) {
    this.listeners.push(callback);
  }

  clearFrame() {
    this.justPressed = {};
    this.mouse.clicked = false;
  }
}
