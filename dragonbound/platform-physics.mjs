// World heights increase upwards. The slowest outfit must be able to reach
// the 82.5-unit ledge in the Sky Tower, even on a high refresh rate display.
export const gravity = 650;
export const jumpSpeed = 338;
export const springSpeed = 530;
export const footRadius = 9;
export const spans = (p, x) => x >= p.a - footRadius && x <= p.b + footRadius;
export const standingOn = (p, x, h) => spans(p, x) && Math.abs(p.h - h) < 2;

// Test both ends of the step in the platform's frame of reference. A lift
// can cross the player's boots between frames, even during a short fall.
export function landingSurface(platforms, x, from, to) {
  let best = null;
  for (const p of platforms) {
    if (!spans(p, x) || from < (p.previousH ?? p.h) - 1e-6 || to > p.h) continue;
    if (!best || p.h > best.h) best = p;
  }
  return best;
}

export function canDrop(platforms, x, h) {
  return platforms.some(p => x >= p.a && x <= p.b && p.h < h - 2);
}

// Time is simulation time so pausing never consumes a press. Only walking
// off an edge grants grace. A jump, launch or deliberate drop spends it.
export class JumpWindow {
  grace = 0;
  buffer = 0;
  reset() { this.grace = this.buffer = 0; }
  walkOff() { this.grace = .09; }
  press(grounded) {
    if (grounded || this.grace > 0) {
      this.reset();
      return true;
    }
    this.buffer = .11;
    return false;
  }
  advance(dt, grounded) {
    this.grace = Math.max(0, this.grace - dt);
    this.buffer = Math.max(0, this.buffer - dt);
    if (!grounded) return false;
    const jump = this.buffer > 0;
    this.reset();
    return jump;
  }
}
