export class Entity {
  constructor(x = 0, y = 0, width = 24, height = 24) {
    this.x = x;
    this.y = y;
    this.vx = 0;
    this.vy = 0;
    this.width = width;
    this.height = height;
    this.alive = true;
    this.facing = 0; // radians
  }

  get left()   { return this.x - this.width / 2; }
  get right()  { return this.x + this.width / 2; }
  get top()    { return this.y - this.height / 2; }
  get bottom() { return this.y + this.height / 2; }

  update(dt) {}
  render(ctx) {}
}
