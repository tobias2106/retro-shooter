export class Pool {
  constructor(factory, maxSize = 100) {
    this.factory = factory;
    this.maxSize = maxSize;
    this.active = [];
    this.inactive = [];
  }

  obtain() {
    if (this.inactive.length > 0) {
      const obj = this.inactive.pop();
      this.active.push(obj);
      return obj;
    }
    if (this.active.length < this.maxSize) {
      const obj = this.factory();
      this.active.push(obj);
      return obj;
    }
    return null; // Pool exhausted
  }

  release(obj) {
    const idx = this.active.indexOf(obj);
    if (idx !== -1) {
      this.active.splice(idx, 1);
      if (obj.reset) obj.reset();
      this.inactive.push(obj);
    }
  }

  releaseAll() {
    while (this.active.length > 0) {
      const obj = this.active.pop();
      if (obj.reset) obj.reset();
      this.inactive.push(obj);
    }
  }

  forEach(fn) {
    for (let i = this.active.length - 1; i >= 0; i--) {
      fn(this.active[i], i);
    }
  }

  get count() { return this.active.length; }
}
