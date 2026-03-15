export class InputManager {
  constructor(canvas) {
    this.canvas = canvas;
    this.keys = {};
    this.mouseButtons = {};
    this.mouseJustPressed = {};
    this._pendingJustPressed = {};
    this.mouseX = 0;
    this.mouseY = 0;

    this._onKeyDown = this._onKeyDown.bind(this);
    this._onKeyUp = this._onKeyUp.bind(this);
    this._onMouseMove = this._onMouseMove.bind(this);
    this._onMouseDown = this._onMouseDown.bind(this);
    this._onMouseUp = this._onMouseUp.bind(this);

    window.addEventListener('keydown', this._onKeyDown);
    window.addEventListener('keyup', this._onKeyUp);
    canvas.addEventListener('mousemove', this._onMouseMove);
    canvas.addEventListener('mousedown', this._onMouseDown);
    canvas.addEventListener('mouseup', this._onMouseUp);
    canvas.addEventListener('contextmenu', e => e.preventDefault());
  }

  _onKeyDown(e) {
    this.keys[e.code] = true;
    // Prevent arrow keys from scrolling
    if (['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'].includes(e.code)) {
      e.preventDefault();
    }
  }

  _onKeyUp(e) {
    this.keys[e.code] = false;
  }

  _onMouseMove(e) {
    const rect = this.canvas.getBoundingClientRect();
    this.mouseX = (e.clientX - rect.left) * (this.canvas.width / rect.width);
    this.mouseY = (e.clientY - rect.top) * (this.canvas.height / rect.height);
  }

  _onMouseDown(e) {
    this.mouseButtons[e.button] = true;
    this._pendingJustPressed[e.button] = true;
  }

  _onMouseUp(e) {
    this.mouseButtons[e.button] = false;
  }

  update() {
    // Flush pending just-pressed to current frame's justPressed
    this.mouseJustPressed = { ...this._pendingJustPressed };
    this._pendingJustPressed = {};
  }

  isKeyDown(code) { return !!this.keys[code]; }
  isMouseDown(button = 0) { return !!this.mouseButtons[button]; }
  wasMouseJustPressed(button = 0) { return !!this.mouseJustPressed[button]; }

  getMouseWorldPos(camera) {
    return {
      x: this.mouseX + camera.x,
      y: this.mouseY + camera.y
    };
  }

  destroy() {
    window.removeEventListener('keydown', this._onKeyDown);
    window.removeEventListener('keyup', this._onKeyUp);
    this.canvas.removeEventListener('mousemove', this._onMouseMove);
    this.canvas.removeEventListener('mousedown', this._onMouseDown);
    this.canvas.removeEventListener('mouseup', this._onMouseUp);
  }
}
