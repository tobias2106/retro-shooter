export class StateMachine {
  constructor() {
    this.states = {};
    this.current = null;
    this.currentName = null;
  }

  register(name, state) {
    this.states[name] = state;
  }

  transition(name, params = {}) {
    if (this.current && this.current.exit) {
      this.current.exit();
    }
    this.current = this.states[name];
    this.currentName = name;
    if (!this.current) throw new Error(`State '${name}' not registered`);
    if (this.current.enter) this.current.enter(params);
  }

  update(dt) {
    if (this.current && this.current.update) this.current.update(dt);
  }

  render(ctx) {
    if (this.current && this.current.render) this.current.render(ctx);
  }
}
