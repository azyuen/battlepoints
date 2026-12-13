import test from 'node:test';
import assert from 'node:assert/strict';
import {JumpWindow, gravity, jumpSpeed, springSpeed, standingOn, landingSurface, canDrop} from '../platform-physics.mjs';
import {combatStats, costumes} from '../encounter-stats.mjs';
import {DuneStage} from '../dunewatch-bp.mjs';
import {ElderStage} from '../elderwood-bp.mjs';
import {EmberStage} from '../emberfall-bp.mjs';
import {CrystalStage} from '../crystaldeep-bp.mjs';
import {VoidStage} from '../voidlands-bp.mjs';

test('jump grace and early presses each apply once, and expire while playing', () => {
  const window = new JumpWindow();
  window.walkOff();
  window.advance(.06, false);
  assert.equal(window.press(false), true);
  assert.equal(window.press(false), false);
  assert.equal(window.advance(.08, true), true);
  assert.equal(window.advance(.01, true), false);
  window.walkOff();
  window.advance(.12, false);
  assert.equal(window.press(false), false);
  assert.equal(window.advance(.12, true), false);
  window.press(false);
  window.reset();
  assert.equal(window.advance(.01, true), false);
});

test('landing picks the highest crossed surface, including moving lifts and boot edges', () => {
  const floor = {a:0, b:200, h:0};
  const ledge = {a:50, b:70, h:40};
  const lift = {a:50, b:100, previousH:35, h:55};
  const platforms = [floor, ledge, lift];
  assert.equal(landingSurface(platforms, 60, 60, 35), lift);
  assert.equal(landingSurface(platforms, 60, 44, 43), lift);
  assert.equal(landingSurface(platforms, 60, 34, 30), null);
  assert.equal(landingSurface([floor, ledge], 43, 42, 39), ledge);
  assert.ok(standingOn(ledge, 43, 40));
  assert.ok(!standingOn(ledge, 40, 40));
  assert.ok(canDrop(platforms, 60, 40));
  assert.ok(!canDrop(platforms, 60, 0));
  assert.ok(!canDrop([ledge], 60, 40));
});

// A geometry check, independent of timing, combat and player skill. Give the
// slowest costume a small takeoff margin and ignore the extra boot overhang.
const speed = Math.min(...costumes.map((_, costume) => combatStats({costume}).speed));
function reachable(stage, powered) {
  const points = stage.platforms.map(body => ({...body, body}));
  const devices = stage.devices || [];
  const lifts = stage.carriers || devices.filter(d => d.kind === 'wood' || d.kind === 'span')
    .map(d => ({body:d.surface, dx:d.dx, dh:d.dy}));
  if (powered) for (const {body, dx, dh} of lifts) {
    for (const u of [1, stage.map?.galleryStop].filter(Boolean)) {
      points.push({body, a:body.a + u*dx, b:body.b + u*dx, h:body.h + u*dh});
    }
  }
  const springs = stage.spring ? [stage.spring] : devices.filter(d => d.kind === 'spring');
  for (const {x,h} of springs) points.push({a:x-12, b:x+12, h, spring:true});
  const reached = new Set(points.filter(p => !p.spring && p.a <= 65 && p.b >= 65 &&
    Math.abs(p.h - (stage.entryHeight || 0)) < 2));
  for (const from of reached) for (const to of points) {
    if (reached.has(to)) continue;
    const gap = Math.max(0, to.a-from.b, from.a-to.b);
    const rise = to.h-from.h;
    if (to.spring) {
      if (!gap && Math.abs(rise) <= 12) reached.add(to);
      continue;
    }
    const v = from.spring ? springSpeed : jumpSpeed;
    const range = speed * (v + Math.sqrt(v*v - 2*gravity*rise)) / gravity;
    if (from.body === to.body || gap + 4 <= range) reached.add(to);
  }
  return [...reached].filter(p => !p.spring);
}

for (const Stage of [ElderStage, CrystalStage, DuneStage, EmberStage, VoidStage]) {
  test(Stage.name + ' supports routes to controls, guards and exits with the slowest costume', () => {
    for (let i=0; i<4; i++) {
      const stage = new Stage(i);
      const before = reachable(stage, false), after = reachable(stage, true);
      const on = (points,x,h) => points.some(p => x >= p.a && x <= p.b && Math.abs(p.h-h)<2);
      const switches = stage.switches || [stage.control].filter(Boolean);
      switches.forEach(({x,h}, k) => assert.ok(on(k ? after : before, x, h), stage.title + ' switch ' + k));
      for (const e of stage.spawn(() => 1)) {
        assert.ok(after.some(p => p.body === e.platform), stage.title + ' ' + e.species);
      }
      if (i === 3) continue;
      const r = stage.map;
      const exit = stage.exitPoint || [r.exit[0]*r.s, (r.floor-r.exit[1])*r.s];
      assert.ok(on(after, ...exit), stage.title + ' exit');
    }
  });
}
