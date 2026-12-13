/*
 * Gadget Lab - physics core.
 * Builds a Matter.js world from a level + the parts the player placed,
 * and runs the special gadgets (trampolines, conveyors, fans, buttons, gates...).
 * Works both in the browser (window.GadgetCore) and in Node (for tests).
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory(require('matter-js'));
  } else {
    root.GadgetCore = factory(root.Matter);
  }
})(typeof self !== 'undefined' ? self : this, function (Matter) {
  'use strict';
  var Engine = Matter.Engine, Bodies = Matter.Bodies, Body = Matter.Body,
      Composite = Matter.Composite, Events = Matter.Events,
      Constraint = Matter.Constraint, Query = Matter.Query;

  var W = 1000, H = 600, GROUND = 570;
  var DEG = Math.PI / 180;
  var STEP_MS = 1000 / 60;

  // Everything the player can drag out of the toolbox.
  var PARTS = {
    plank:      { name: 'Plank',      rotate: 15, icon: 'plank' },
    trampoline: { name: 'Trampoline', rotate: 15, icon: 'trampoline' },
    conveyor:   { name: 'Conveyor',   rotate: 15, flip: true, icon: 'conveyor' },
    fan:        { name: 'Fan',        rotate: 90, icon: 'fan' },
    domino:     { name: 'Domino',     rotate: 0,  icon: 'domino' },
    crate:      { name: 'Crate',      rotate: 0,  icon: 'crate' },
    ball:       { name: 'Ball',       rotate: 0,  icon: 'ball' },
    bowling:    { name: 'Bowling Ball', rotate: 0, icon: 'bowling' },
    balloon:    { name: 'Balloon',    rotate: 0,  icon: 'balloon' },
    // Extra parts for Free Build mode
    wall:       { name: 'Block',      rotate: 15, icon: 'wall' },
    basket:     { name: 'Basket',     rotate: 0,  icon: 'basket' },
    button:     { name: 'Button',     rotate: 90, icon: 'button' },
    gate:       { name: 'Gate',       rotate: 15, icon: 'gate' },
    seesaw:     { name: 'Seesaw',     rotate: 15, icon: 'seesaw' },
    spikes:     { name: 'Spikes',     rotate: 90, icon: 'spikes' }
  };

  var SIZES = {
    plank: { w: 160, h: 14 },
    trampoline: { w: 110, h: 18 },
    conveyor: { w: 180, h: 20 },
    fan: { w: 50, h: 50 },
    domino: { w: 14, h: 80 },
    crate: { w: 48, h: 48 },
    seesaw: { w: 240, h: 14 },
    button: { w: 70, h: 12 },
    wall: { w: 120, h: 20 },
    gate: { w: 120, h: 14 },
    spikes: { w: 120, h: 20 },
    basket: { w: 130, h: 90 }
  };

  var TRAMPOLINE_BOUNCE = 15.5;   // px per step pushed off a trampoline
  var CONVEYOR_SPEED = 4.5;       // px per step along the belt
  var WIND_LENGTH = 420;
  var WIND_WIDTH = 80;
  var WIND_K = 3.2e-5;            // force per px of object size
  var BALLOON_LIFT = 1.3;         // times gravity, upward

  function rad(a) { return (a || 0) * DEG; }

  function Sim(level, placed, opts) {
    opts = opts || {};
    this.level = level;
    this.engine = Engine.create({ enableSleeping: false });
    this.engine.gravity.y = 1;
    this.engine.positionIterations = 10;
    this.engine.velocityIterations = 8;
    this.world = this.engine.world;
    this.items = [];
    this.fx = [];          // effects for the UI (sounds, sparkles)
    this.frame = 0;
    this.goalFrames = 0;
    this.idleFrames = 0;
    this.state = 'build';  // build | running | won | lost
    this.message = '';
    this.pendingBounces = [];
    this.pendingPresses = [];
    this.pendingSoft = [];
    this.pendingBelt = [];

    var walls = level.walls || {};
    var stat = { isStatic: true, friction: 0.4, restitution: 0.1 };
    this.addRaw(Bodies.rectangle(W / 2, GROUND + 40, W + 400, 80, stat), { type: 'ground' });
    if (walls.left !== false) this.addRaw(Bodies.rectangle(-20, H / 2 - 200, 40, H + 400, stat), { type: 'edge' });
    if (walls.right !== false) this.addRaw(Bodies.rectangle(W + 20, H / 2 - 200, 40, H + 400, stat), { type: 'edge' });

    var i;
    for (i = 0; i < level.parts.length; i++) this.add(level.parts[i], true);
    for (i = 0; i < (placed || []).length; i++) this.add(placed[i], false);

    this.target = this.byId(level.target);
    this.goal = null;
    for (i = 0; i < this.items.length; i++) {
      if (this.items[i].goalRect) { this.goal = this.items[i]; break; }
    }
    this._hookEvents();
  }

  Sim.prototype.addRaw = function (body, meta) {
    var item = { spec: meta, bodies: [body], fixed: true, type: meta.type, hidden: true };
    body.gadget = item;
    Composite.add(this.world, body);
    this.items.push(item);
    return item;
  };

  Sim.prototype.byId = function (id) {
    if (id === undefined || id === null) return null;
    for (var i = 0; i < this.items.length; i++) if (this.items[i].spec.id === id) return this.items[i];
    return null;
  };

  // Create the Matter bodies for one part description.
  Sim.prototype.add = function (spec, fixed) {
    var t = spec.type, x = spec.x, y = spec.y, a = rad(spec.angle);
    var item = { spec: spec, type: t, fixed: fixed, bodies: [], constraints: [] };
    var b, s;
    var stat = { isStatic: true, angle: a, friction: 0.7, restitution: 0.15 };

    switch (t) {
      case 'wall':
        b = Bodies.rectangle(x, y, spec.w || SIZES.wall.w, spec.h || SIZES.wall.h, stat);
        item.bodies.push(b);
        break;
      case 'plank':
        s = SIZES.plank;
        b = Bodies.rectangle(x, y, spec.w || s.w, s.h, { isStatic: true, angle: a, friction: 0.15, restitution: 0.2 });
        item.bodies.push(b);
        break;
      case 'trampoline':
        s = SIZES.trampoline;
        b = Bodies.rectangle(x, y, s.w, s.h, { isStatic: true, angle: a, friction: 0.2, restitution: 0.4 });
        item.bodies.push(b);
        break;
      case 'conveyor':
        s = SIZES.conveyor;
        b = Bodies.rectangle(x, y, spec.w || s.w, s.h, { isStatic: true, angle: a, friction: 0.6, restitution: 0.05, chamfer: { radius: 9 } });
        item.dir = spec.dir === -1 ? -1 : 1;
        item.bodies.push(b);
        break;
      case 'fan':
        s = SIZES.fan;
        b = Bodies.rectangle(x, y, s.w, s.h, stat);
        item.on = spec.on !== false;
        item.bodies.push(b);
        break;
      case 'spikes':
        b = Bodies.rectangle(x, y, spec.w || SIZES.spikes.w, spec.h || SIZES.spikes.h, stat);
        item.bodies.push(b);
        break;
      case 'basket': {
        // x = centre, y = bottom, w = inside width, h = wall height
        var th = 12, bw = spec.w || SIZES.basket.w, bh = spec.h || SIZES.basket.h;
        var opt = { isStatic: true, friction: 0.5, restitution: 0.05 };
        item.bodies.push(Bodies.rectangle(x, y - th / 2, bw + th * 2, th, opt));
        item.bodies.push(Bodies.rectangle(x - bw / 2 - th / 2, y - bh / 2, th, bh, opt));
        item.bodies.push(Bodies.rectangle(x + bw / 2 + th / 2, y - bh / 2, th, bh, opt));
        item.goalRect = { x: x - bw / 2, y: y - bh, w: bw, h: bh - th };
        break;
      }
      case 'goal':
        item.goalRect = { x: x - spec.w / 2, y: y - spec.h / 2, w: spec.w, h: spec.h };
        break;
      case 'button':
        s = SIZES.button;
        b = Bodies.rectangle(x, y, s.w, s.h, stat);
        item.pressed = false;
        item.bodies.push(b);
        break;
      case 'gate':
        b = Bodies.rectangle(x, y, spec.w || SIZES.gate.w, spec.h || SIZES.gate.h, stat);
        item.open = false;
        item.bodies.push(b);
        break;
      case 'seesaw':
        s = SIZES.seesaw;
        b = Bodies.rectangle(x, y, spec.w || s.w, s.h, { density: 0.002, friction: 0.5, angle: a, restitution: 0.05 });
        Body.setInertia(b, b.inertia / 4); // swing freely, like a real seesaw
        item.bodies.push(b);
        item.constraints.push(Constraint.create({ bodyA: b, pointB: { x: x, y: y }, stiffness: 1, length: 0 }));
        break;
      case 'domino':
        s = SIZES.domino;
        b = Bodies.rectangle(x, y, s.w, s.h, { density: 0.002, friction: 0.1, frictionStatic: 0.5, restitution: 0.02, angle: a });
        item.bodies.push(b);
        break;
      case 'crate':
        s = SIZES.crate;
        b = Bodies.rectangle(x, y, s.w, s.h, { density: 0.0015, friction: 0.5, restitution: 0.05, angle: a });
        item.bodies.push(b);
        break;
      case 'ball':
        b = Bodies.circle(x, y, 18, { density: 0.001, friction: 0.05, frictionAir: 0.001, restitution: 0.5 });
        item.bodies.push(b);
        break;
      case 'bowling':
        b = Bodies.circle(x, y, 24, { density: 0.006, friction: 0.08, frictionAir: 0.0005, restitution: 0.05 });
        item.bodies.push(b);
        break;
      case 'balloon':
        b = Bodies.circle(x, y, 24, { density: 0.0005, friction: 0, frictionStatic: 0, frictionAir: 0.035, restitution: 0.3 });
        item.bodies.push(b);
        break;
      default:
        throw new Error('Unknown part type: ' + t);
    }
    for (var i = 0; i < item.bodies.length; i++) {
      item.bodies[i].gadget = item;
      Composite.add(this.world, item.bodies[i]);
    }
    for (i = 0; i < item.constraints.length; i++) Composite.add(this.world, item.constraints[i]);
    this.items.push(item);
    return item;
  };

  Sim.prototype.dynamicBodies = function () {
    var out = [];
    var all = Composite.allBodies(this.world);
    for (var i = 0; i < all.length; i++) if (!all[i].isStatic && all[i].gadget.type !== 'seesaw') out.push(all[i]);
    return out;
  };

  function fanDir(item) {
    var a = rad(item.spec.angle);
    return { x: Math.cos(a), y: Math.sin(a) };
  }

  Sim.prototype._hookEvents = function () {
    var self = this;
    Events.on(this.engine, 'beforeUpdate', function () { self._applyForces(); });
    Events.on(this.engine, 'collisionStart', function (e) {
      for (var i = 0; i < e.pairs.length; i++) self._onStart(e.pairs[i]);
    });
    Events.on(this.engine, 'collisionActive', function (e) {
      for (var i = 0; i < e.pairs.length; i++) self._onActive(e.pairs[i]);
    });
    Events.on(this.engine, 'afterUpdate', function () { self._afterUpdate(); });
  };

  Sim.prototype._applyForces = function () {
    var bodies = this.dynamicBodies();
    var g = this.engine.gravity;
    for (var i = 0; i < bodies.length; i++) {
      var b = bodies[i];
      if (b.gadget.type === 'balloon') {
        Body.applyForce(b, b.position, { x: 0, y: -b.mass * g.y * g.scale * BALLOON_LIFT });
      }
    }
    for (var f = 0; f < this.items.length; f++) {
      var fan = this.items[f];
      if (fan.type !== 'fan' || !fan.on) continue;
      var d = fanDir(fan), c = fan.bodies[0].position;
      for (i = 0; i < bodies.length; i++) {
        b = bodies[i];
        var rx = b.position.x - c.x, ry = b.position.y - c.y;
        var along = rx * d.x + ry * d.y;
        var side = -rx * d.y + ry * d.x;
        var size = Math.max(b.bounds.max.x - b.bounds.min.x, b.bounds.max.y - b.bounds.min.y);
        if (along > 20 && along < WIND_LENGTH && Math.abs(side) < WIND_WIDTH / 2 + size * 0.3) {
          var k = WIND_K * size * (1 - 0.4 * along / WIND_LENGTH);
          Body.applyForce(b, b.position, { x: d.x * k, y: d.y * k });
        }
      }
    }
  };

  function other(pair, item) {
    return pair.bodyA.gadget === item ? pair.bodyB : pair.bodyA;
  }

  Sim.prototype._onStart = function (pair) {
    var A = pair.bodyA.gadget, B = pair.bodyB.gadget;
    var list = [[A, B, pair.bodyB], [B, A, pair.bodyA]];
    for (var i = 0; i < 2; i++) {
      var me = list[i][0], them = list[i][1], body = list[i][2];
      if (body.isStatic) continue;
      if (me.type === 'trampoline') this.pendingBounces.push({ tramp: me, body: body });
      if (me.type === 'button' && !me.pressed) this.pendingPresses.push(me);
      if (me.type === 'spikes' && them.type === 'balloon') this._pop(them);
      if (me.type === 'basket') this.pendingSoft.push(body);
      if (me.type === 'conveyor') this.pendingBelt.push({ conv: me, body: body });
    }
    var rel = Math.abs(pair.bodyA.velocity.y - pair.bodyB.velocity.y) + Math.abs(pair.bodyA.velocity.x - pair.bodyB.velocity.x);
    if (rel > 2.5) {
      var p = pair.collision.supports && pair.collision.supports[0];
      this.fx.push({ type: 'hit', x: p ? p.x : pair.bodyA.position.x, y: p ? p.y : pair.bodyA.position.y, power: Math.min(1, rel / 14) });
    }
  };

  Sim.prototype._onActive = function (pair) {
    var A = pair.bodyA.gadget, B = pair.bodyB.gadget;
    if (A.type === 'conveyor' && !pair.bodyB.isStatic) this.pendingBelt.push({ conv: A, body: pair.bodyB });
    else if (B.type === 'conveyor' && !pair.bodyA.isStatic) this.pendingBelt.push({ conv: B, body: pair.bodyA });
  };

  // Conveyor belts are grippy: they stop things bouncing off and carry them along.
  Sim.prototype._applyBelt = function (conv, body) {
    var cb = conv.bodies[0], a = cb.angle;
    var t = { x: Math.cos(a) * conv.dir, y: Math.sin(a) * conv.dir };
    var n = { x: Math.sin(a), y: -Math.cos(a) };
    if ((body.position.x - cb.position.x) * n.x + (body.position.y - cb.position.y) * n.y < 0) { n.x = -n.x; n.y = -n.y; }
    var v = body.velocity;
    var vt = v.x * t.x + v.y * t.y, vn = v.x * n.x + v.y * n.y;
    vt += (CONVEYOR_SPEED - vt) * 0.3;
    if (vn > 0) vn *= 0.3;
    Body.setVelocity(body, { x: t.x * vt + n.x * vn, y: t.y * vt + n.y * vn });
  };

  Sim.prototype._pop = function (balloonItem) {
    if (balloonItem.popped) return;
    balloonItem.popped = true;
    var b = balloonItem.bodies[0];
    this.fx.push({ type: 'pop', x: b.position.x, y: b.position.y });
    Composite.remove(this.world, b);
    if (this.target === balloonItem && this.state === 'running') {
      this.state = 'lost';
      this.message = 'Pop! The balloon hit the spikes.';
    }
  };

  Sim.prototype._afterUpdate = function () {
    var i, j;
    for (i = 0; i < this.pendingBounces.length; i++) {
      var pb = this.pendingBounces[i], tr = pb.tramp.bodies[0], body = pb.body;
      var a = tr.angle;
      var n = { x: Math.sin(a), y: -Math.cos(a) };
      var rx = body.position.x - tr.position.x, ry = body.position.y - tr.position.y;
      if (rx * n.x + ry * n.y < 0) { n.x = -n.x; n.y = -n.y; }
      var v = body.velocity, vn = v.x * n.x + v.y * n.y;
      var target = TRAMPOLINE_BOUNCE * (body.gadget.type === 'bowling' ? 0.6 : 1);
      if (vn < target) {
        Body.setVelocity(body, { x: v.x + n.x * (target - vn), y: v.y + n.y * (target - vn) });
        this.fx.push({ type: 'boing', x: body.position.x, y: body.position.y });
        pb.tramp.squash = 1;
      }
    }
    this.pendingBounces.length = 0;

    // Baskets are soft like a net: they soak up bounces.
    for (i = 0; i < this.pendingSoft.length; i++) {
      var sb = this.pendingSoft[i];
      Body.setVelocity(sb, { x: sb.velocity.x * 0.3, y: sb.velocity.y * 0.3 });
      Body.setAngularVelocity(sb, sb.angularVelocity * 0.5);
    }
    this.pendingSoft.length = 0;

    for (i = 0; i < this.pendingBelt.length; i++) this._applyBelt(this.pendingBelt[i].conv, this.pendingBelt[i].body);
    this.pendingBelt.length = 0;

    for (i = 0; i < this.pendingPresses.length; i++) {
      var btn = this.pendingPresses[i];
      if (btn.pressed) continue;
      btn.pressed = true;
      this.fx.push({ type: 'click', x: btn.spec.x, y: btn.spec.y });
      // A button with no "triggers" list (Free Build) works every gate and fan.
      var targets = btn.spec.triggers || null, list = [];
      for (j = 0; j < this.items.length; j++) {
        var cand = this.items[j];
        if (targets ? targets.indexOf(cand.spec.id) >= 0 : (cand.type === 'gate' || cand.type === 'fan')) list.push(cand);
      }
      for (j = 0; j < list.length; j++) {
        var tItem = list[j];
        if (!tItem) continue;
        if (tItem.type === 'gate' && !tItem.open) {
          tItem.open = true;
          Composite.remove(this.world, tItem.bodies[0]);
          this.fx.push({ type: 'gate', x: tItem.spec.x, y: tItem.spec.y });
        } else if (tItem.type === 'fan') {
          tItem.on = !tItem.on;
          this.fx.push({ type: 'whoosh', x: tItem.spec.x, y: tItem.spec.y });
        }
      }
    }
    this.pendingPresses.length = 0;
  };

  Sim.prototype.start = function () { this.state = 'running'; };

  Sim.prototype.step = function () {
    if (this.state === 'build') return;
    Engine.update(this.engine, STEP_MS);
    this.frame++;
    if (this.state !== 'running') return;

    // Goal check: the target must stay inside the goal for half a second.
    var t = this.target, g = this.goal;
    if (t && g && !t.popped) {
      var p = t.bodies[0].position, r = g.goalRect;
      if (p.x > r.x && p.x < r.x + r.w && p.y > r.y && p.y < r.y + r.h) this.goalFrames++;
      else this.goalFrames = 0;
      if (this.goalFrames >= 30) {
        this.state = 'won';
        this.fx.push({ type: 'win', x: p.x, y: p.y });
      }
    }

    // Has everything stopped moving?
    var moving = false, bodies = this.dynamicBodies();
    for (var i = 0; i < bodies.length; i++) {
      var b = bodies[i];
      if (b.position.y > H + 200) continue;
      if (b.speed > 0.08 || Math.abs(b.angularVelocity) > 0.004) { moving = true; break; }
    }
    this.idleFrames = moving ? 0 : this.idleFrames + 1;
  };

  // Is this player-placed item overlapping something, or off the board?
  Sim.prototype.isBlocked = function (item) {
    var others = [];
    var all = Composite.allBodies(this.world);
    for (var i = 0; i < all.length; i++) if (all[i].gadget !== item) others.push(all[i]);
    for (i = 0; i < item.bodies.length; i++) {
      var b = item.bodies[i];
      if (b.bounds.min.x < 0 || b.bounds.max.x > W || b.bounds.min.y < -40 || b.bounds.max.y > GROUND + 2) return true;
      var hits = Query.collides(b, others);
      for (var j = 0; j < hits.length; j++) if (hits[j].depth > 3) return true;
    }
    // Keep clear of goal zones a little, so parts don't hide the goal
    return false;
  };

  // Run a whole simulation headlessly. Used by the tests and the level checker.
  function runHeadless(level, placed, maxSeconds) {
    var sim = new Sim(level, placed);
    sim.start();
    var max = (maxSeconds || 20) * 60;
    for (var f = 0; f < max; f++) {
      sim.step();
      if (sim.state !== 'running') break;
      if (sim.idleFrames > 120 && f > 120) break;
    }
    return { won: sim.state === 'won', state: sim.state, frames: sim.frame, sim: sim };
  }

  return {
    W: W, H: H, GROUND: GROUND, PARTS: PARTS, SIZES: SIZES, STEP_MS: STEP_MS,
    WIND_LENGTH: WIND_LENGTH, WIND_WIDTH: WIND_WIDTH,
    Sim: Sim, runHeadless: runHeadless, Matter: Matter
  };
});
