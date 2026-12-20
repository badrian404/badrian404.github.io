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
    spikes:     { name: 'Spikes',     rotate: 90, icon: 'spikes' },
    // Light & electricity
    lamp:       { name: 'Lamp',       rotate: 15, icon: 'lamp' },
    lens:       { name: 'Magnifier',  rotate: 15, icon: 'lens' },
    solar:      { name: 'Solar Panel', rotate: 15, icon: 'solar' },
    bulb:       { name: 'Light Bulb', rotate: 0,  icon: 'bulb' },
    battery:    { name: 'Battery',    rotate: 0,  icon: 'battery' },
    motor:      { name: 'Motor',      rotate: 15, flip: true, icon: 'motor' },
    car:        { name: 'Electric Car', rotate: 0, flip: true, icon: 'car' },
    // More balls
    beachball:  { name: 'Beach Ball', rotate: 0,  icon: 'beachball' },
    bouncy:     { name: 'Bouncy Ball', rotate: 0, icon: 'bouncy' },
    steel:      { name: 'Steel Ball', rotate: 0,  icon: 'steel' },
    basketball: { name: 'Basketball', rotate: 0,  icon: 'basketball' },
    rope:       { name: 'Rope',       rotate: 0,  icon: 'rope' }
  };

  // What can be connected to what (Free Build wiring).
  var POWER_SOURCES = { battery: 1, solar: 1 };
  var POWERED = { bulb: 1, motor: 1, car: 1 };
  var SWITCHABLE = { gate: 1, fan: 1, lamp: 1, bulb: 1, motor: 1, car: 1, conveyor: 1 };
  // Things that burst on spikes or in a magnifier's hot spot.
  var POPPABLE = { balloon: 'balloon', beachball: 'beach ball' };
  var TIEABLE = { ball: 1, bowling: 1, beachball: 1, bouncy: 1, steel: 1, basketball: 1, balloon: 1, crate: 1, domino: 1 };

  // Radius, weight and bounciness of every kind of ball.
  var BALLS = {
    ball:       { r: 18, density: 0.001,   friction: 0.05, frictionAir: 0.001,  restitution: 0.5 },
    bowling:    { r: 24, density: 0.006,   friction: 0.08, frictionAir: 0.0005, restitution: 0.05 },
    beachball:  { r: 30, density: 0.00025, friction: 0.1,  frictionAir: 0.015,  restitution: 0.75 },
    bouncy:     { r: 12, density: 0.0015,  friction: 0.05, frictionAir: 0.001,  restitution: 0.95 },
    steel:      { r: 16, density: 0.012,   friction: 0.05, frictionAir: 0.0005, restitution: 0.1 },
    basketball: { r: 22, density: 0.0012,  friction: 0.08, frictionAir: 0.002,  restitution: 0.72 }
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
    basket: { w: 130, h: 90 },
    lamp: { w: 46, h: 34 },
    lens: { w: 84, h: 12 },
    solar: { w: 96, h: 14 },
    bulb: { r: 16 },
    battery: { w: 48, h: 28 },
    motor: { r: 18, arm: 140 },
    car: { w: 84, h: 22, wheel: 13 }
  };

  var LIGHT_RANGE = 700;   // how far a lamp shines
  var LENS_FOCUS = 140;    // a magnifier focuses light this far behind it
  var HOT_RADIUS = 36;     // how close to the focus point counts as "hot"
  var PANEL_NEED = 0.5;    // light a solar panel needs to make electricity
  var MOTOR_SPEED = 0.1;   // radians per step
  var CAR_SPEED = 0.25;    // wheel spin per step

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
    this.beams = [];
    this.powered = false;

    var walls = level.walls || {};
    var stat = { isStatic: true, friction: 0.4, restitution: 0.1 };
    this.addRaw(Bodies.rectangle(W / 2, GROUND + 40, W + 400, 80, stat), { type: 'ground' });
    if (walls.left !== false) this.addRaw(Bodies.rectangle(-20, H / 2 - 200, 40, H + 400, stat), { type: 'edge' });
    if (walls.right !== false) this.addRaw(Bodies.rectangle(W + 20, H / 2 - 200, 40, H + 400, stat), { type: 'edge' });

    var i;
    for (i = 0; i < level.parts.length; i++) this.add(level.parts[i], true);
    for (i = 0; i < (placed || []).length; i++) this.add(placed[i], false);

    // Ropes are tied to other parts, so they are made last.
    for (i = 0; i < this.items.length; i++) if (this.items[i].type === 'rope') this._tieRope(this.items[i]);

    this.target = this.byId(level.target);
    // Which goal counts: the one the level names, else the first one.
    this.goal = level.goalId ? this.byId(level.goalId) : null;
    for (i = 0; !this.goal && i < this.items.length; i++) {
      if (this.items[i].goalRect) { this.goal = this.items[i]; break; }
    }
    this._hookEvents();
    // Free Build wiring: a device with a button wired to it waits for the button.
    this.wired = !!level.wired;
    for (i = 0; i < this.items.length; i++) this.items[i].switchOn = true;
    for (i = 0; i < this.items.length; i++) {
      var btnItem = this.items[i];
      if (btnItem.type !== 'button' || !btnItem.spec.triggers) continue;
      for (var tj = 0; tj < btnItem.spec.triggers.length; tj++) {
        var tgt = this.byId(btnItem.spec.triggers[tj]);
        if (tgt && POWERED[tgt.type]) tgt.switchOn = false;
      }
    }
    this.updateLight(false);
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
        item.on = spec.on !== false;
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
      case 'ball': case 'bowling': case 'beachball': case 'bouncy': case 'steel': case 'basketball': {
        var bt = BALLS[t];
        b = Bodies.circle(x, y, bt.r, { density: bt.density, friction: bt.friction, frictionAir: bt.frictionAir, restitution: bt.restitution });
        item.radius = bt.r;
        item.bodies.push(b);
        break;
      }
      case 'lamp':
        s = SIZES.lamp;
        b = Bodies.rectangle(x, y, s.w, s.h, stat);
        item.on = spec.on !== false;
        item.bodies.push(b);
        break;
      case 'lens':
        s = SIZES.lens;
        // Light goes through it and so do balls: it is a "sensor" body.
        b = Bodies.rectangle(x, y, s.w, s.h, { isStatic: true, isSensor: true, angle: rad(spec.angle === undefined ? 90 : spec.angle) });
        item.bodies.push(b);
        break;
      case 'solar':
        s = SIZES.solar;
        b = Bodies.rectangle(x, y, s.w, s.h, stat);
        item.light = 0;
        item.bodies.push(b);
        break;
      case 'bulb':
        b = Bodies.circle(x, y, SIZES.bulb.r, { isStatic: true, friction: 0.5 });
        item.powered = false;
        item.bodies.push(b);
        break;
      case 'battery':
        s = SIZES.battery;
        b = Bodies.rectangle(x, y, s.w, s.h, stat);
        item.bodies.push(b);
        break;
      case 'motor': {
        s = SIZES.motor;
        var mg = Body.nextGroup(true);
        b = Bodies.circle(x, y, s.r, { isStatic: true, collisionFilter: { group: mg } });
        var arm = Bodies.rectangle(x, y, s.arm, 12, { density: 0.02, friction: 0.5, restitution: 0.3, angle: a, collisionFilter: { group: mg } });
        item.bodies.push(b, arm);
        item.arm = arm;
        item.holdAngle = a;
        item.dir = spec.dir === -1 ? -1 : 1;
        item.constraints.push(Constraint.create({ bodyA: arm, pointB: { x: x, y: y }, stiffness: 1, length: 0 }));
        break;
      }
      case 'car': {
        s = SIZES.car;
        var cg = Body.nextGroup(true);
        var wo = { collisionFilter: { group: cg }, friction: 0.9, density: 0.002, restitution: 0.1 };
        b = Bodies.rectangle(x, y, s.w, s.h, { collisionFilter: { group: cg }, density: 0.002, friction: 0.4, chamfer: { radius: 6 } });
        var w1 = Bodies.circle(x - 27, y + 13, s.wheel, wo), w2 = Bodies.circle(x + 27, y + 13, s.wheel, wo);
        item.bodies.push(b, w1, w2);
        item.wheels = [w1, w2];
        item.dir = spec.dir === -1 ? -1 : 1;
        item.constraints.push(Constraint.create({ bodyA: b, pointA: { x: -27, y: 13 }, bodyB: w1, stiffness: 1, length: 0 }));
        item.constraints.push(Constraint.create({ bodyA: b, pointA: { x: 27, y: 13 }, bodyB: w2, stiffness: 1, length: 0 }));
        break;
      }
      case 'rope':
        // The peg is a "sensor" (nothing bumps into it). The rope itself is
        // tied up later in _tieRope, because it needs the thing it holds.
        b = Bodies.circle(x, y, 8, { isStatic: true, isSensor: true });
        item.bodies.push(b);
        item.burnt = false;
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

  Sim.prototype._tieRope = function (rope) {
    var held = this.byId(rope.spec.holds);
    if (!held || !held.bodies.length || held === rope) return;
    var hb = held.bodies[0];
    var top = { x: 0, y: -(held.radius || (hb.bounds.max.y - hb.bounds.min.y) / 2) };
    var ax = rope.spec.x, ay = rope.spec.y;
    var len = Math.sqrt(Math.pow(hb.position.x + top.x - ax, 2) + Math.pow(hb.position.y + top.y - ay, 2));
    rope.held = held;
    rope.constraint = Constraint.create({ pointA: { x: ax, y: ay }, bodyB: hb, pointB: top, length: len, stiffness: 0.9, damping: 0.05 });
    Composite.add(this.world, rope.constraint);
  };

  Sim.prototype.dynamicBodies = function () {
    var out = [];
    var all = Composite.allBodies(this.world);
    for (var i = 0; i < all.length; i++) {
      var t = all[i].gadget.type;
      if (!all[i].isStatic && t !== 'seesaw' && t !== 'motor') out.push(all[i]);
    }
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
    // Electric things run when the power is on.
    for (var m = 0; m < this.items.length; m++) {
      var it = this.items[m];
      if (it.type === 'motor') {
        if (it.running) { Body.setAngularVelocity(it.arm, it.dir * MOTOR_SPEED); it.holdAngle = it.arm.angle; }
        else { Body.setAngle(it.arm, it.holdAngle); Body.setAngularVelocity(it.arm, 0); }
      } else if (it.type === 'car' && it.running) {
        Body.setAngularVelocity(it.wheels[0], it.dir * CAR_SPEED);
        Body.setAngularVelocity(it.wheels[1], it.dir * CAR_SPEED);
      }
    }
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
      if (me.type === 'spikes' && POPPABLE[them.type]) this._pop(them);
      if (me.type === 'basket') {
        this.pendingSoft.push(body);
        // A basket with "triggers" works like a button when something lands in it.
        if (me.spec.triggers && !me.pressed && (pair.bodyA === me.bodies[0] || pair.bodyB === me.bodies[0])) this.pendingPresses.push(me);
      }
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
    if (conv.on === false) return; // a switched-off belt is just a still surface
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
      var what = POPPABLE[balloonItem.type] || 'balloon';
      this.message = balloonItem.burntPop ? 'Pop! The hot light burst the ' + what + '.' : 'Pop! The ' + what + ' hit the spikes.';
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
      var bt = body.gadget.type;
      var target = TRAMPOLINE_BOUNCE * (bt === 'bowling' ? 0.6 : bt === 'steel' ? 0.7 : 1);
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
        if (targets ? targets.indexOf(cand.spec.id) >= 0 : (cand.type === 'gate' || cand.type === 'fan' || cand.type === 'lamp')) list.push(cand);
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
        } else if (tItem.type === 'conveyor') {
          tItem.on = !tItem.on;   // buttons flip a conveyor on/off, like a fan
          this.fx.push({ type: 'click', x: tItem.spec.x, y: tItem.spec.y });
        } else if (tItem.type === 'lamp') {
          tItem.on = !tItem.on;
          this.fx.push({ type: 'click', x: tItem.spec.x, y: tItem.spec.y });
        } else if (POWERED[tItem.type]) {
          tItem.switchOn = !tItem.switchOn;   // a button works like a light switch
          this.fx.push({ type: 'click', x: tItem.spec.x, y: tItem.spec.y });
        }
      }
    }
    this.pendingPresses.length = 0;
  };

  // ---------- light & electricity ----------
  // Where does a ray from `o` going `d` first hit something? Returns {t, body, lens}.
  Sim.prototype._ray = function (o, d, maxT, skipItem, usedLens) {
    var best = null, all = Composite.allBodies(this.world);
    for (var i = 0; i < all.length; i++) {
      var body = all[i], g = body.gadget;
      if (g === skipItem || g === usedLens) continue;
      var isLens = g.type === 'lens';
      if (body.isSensor && !isLens) continue;
      var v = body.vertices;
      for (var k = 0; k < v.length; k++) {
        var p1 = v[k], p2 = v[(k + 1) % v.length];
        var ex = p2.x - p1.x, ey = p2.y - p1.y;
        var den = d.x * ey - d.y * ex;
        if (Math.abs(den) < 1e-9) continue;
        var wx = p1.x - o.x, wy = p1.y - o.y;
        var tt = (wx * ey - wy * ex) / den;
        var u = (wx * d.y - wy * d.x) / den;
        if (tt > 0.5 && tt <= maxT && u >= 0 && u <= 1 && (!best || tt < best.t)) best = { t: tt, body: body, lens: isLens };
      }
    }
    return best;
  };

  function distToSeg(p, a, b) {
    var dx = b.x - a.x, dy = b.y - a.y, L = dx * dx + dy * dy;
    var u = L ? Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / L)) : 0;
    var qx = a.x + u * dx - p.x, qy = a.y + u * dy - p.y;
    return Math.sqrt(qx * qx + qy * qy);
  }

  // Trace every lamp's beam, light up solar panels, burn ropes, then switch power.
  Sim.prototype.updateLight = function (live) {
    var i, it, beams = [];
    for (i = 0; i < this.items.length; i++) if (this.items[i].type === 'solar') this.items[i].light = 0;
    for (i = 0; i < this.items.length; i++) {
      var lamp = this.items[i];
      if (lamp.type !== 'lamp' || !lamp.on) continue;
      var lb = lamp.bodies[0], a = lb.angle;
      var d = { x: Math.cos(a), y: Math.sin(a) };
      var start = { x: lb.position.x + d.x * 26, y: lb.position.y + d.y * 26 };
      var beam = { segs: [], focus: null, hot: null, hit: null, lamp: lamp };
      var traveled = 0, remaining = LIGHT_RANGE, usedLens = null, focusAt = 0;
      for (var pass = 0; pass < 3; pass++) {
        var hit = this._ray(start, d, remaining, lamp, usedLens);
        if (hit && hit.lens && !usedLens) {
          var P = { x: start.x + d.x * hit.t, y: start.y + d.y * hit.t };
          beam.segs.push({ a: start, b: P, from: traveled, to: traveled + hit.t, focused: false });
          traveled += hit.t; remaining -= hit.t;
          usedLens = hit.body.gadget;
          beam.lensPoint = P;
          beam.focus = { x: P.x + d.x * LENS_FOCUS, y: P.y + d.y * LENS_FOCUS };
          focusAt = traveled + LENS_FOCUS;
          start = P;
          continue;
        }
        if (hit && hit.lens) { // a second lens: just shine through it
          usedLens = usedLens || hit.body.gadget;
        }
        var len = hit && !hit.lens ? hit.t : remaining;
        var end = { x: start.x + d.x * len, y: start.y + d.y * len };
        beam.segs.push({ a: start, b: end, from: traveled, to: traveled + len, focused: !!beam.focus });
        traveled += len;
        if (hit && !hit.lens) {
          var intensity = Math.max(0, 1 - traveled / LIGHT_RANGE);
          var hot = false;
          if (beam.focus) {
            var fdx = end.x - beam.focus.x, fdy = end.y - beam.focus.y;
            if (Math.sqrt(fdx * fdx + fdy * fdy) < HOT_RADIUS) { hot = true; intensity = 2; }
          }
          beam.hit = { body: hit.body, point: end, intensity: intensity, hot: hot };
          if (hot) beam.hot = end;
        }
        if (beam.focus && !beam.hot && traveled >= focusAt) beam.hot = beam.focus; // focus point in open air
        break;
      }
      beams.push(beam);

      if (beam.hit) {
        var hg = beam.hit.body.gadget;
        if (hg.type === 'solar') hg.light = Math.max(hg.light, beam.hit.intensity);
        if (live && beam.hit.hot && POPPABLE[hg.type]) { hg.burntPop = true; this._pop(hg); }
      }
      if (live && beam.hot) {
        for (var r = 0; r < this.items.length; r++) {
          var rope = this.items[r];
          if (rope.type !== 'rope' || rope.burnt || !rope.constraint) continue;
          var hb = rope.held.bodies[0], pb = rope.constraint.pointB;
          var tip = { x: hb.position.x + pb.x, y: hb.position.y + pb.y };
          if (distToSeg(beam.hot, { x: rope.spec.x, y: rope.spec.y }, tip) < 18) {
            rope.burnt = true;
            Composite.remove(this.world, rope.constraint);
            this.fx.push({ type: 'burn', x: beam.hot.x, y: beam.hot.y });
          }
        }
      }
    }
    this.beams = beams;

    // Power. In the levels every battery or lit solar panel powers everything.
    // In Free Build ("wired"), a device only gets power through its own wires.
    var power = false, j, src;
    var active = function (x) { return x.type === 'battery' || (x.type === 'solar' && x.light >= PANEL_NEED); };
    for (i = 0; i < this.items.length; i++) if (active(this.items[i])) { power = true; break; }
    var anyRunning = false;
    for (i = 0; i < this.items.length; i++) {
      it = this.items[i];
      if (!POWERED[it.type]) continue;
      var fed = false;
      if (!this.wired) fed = power;
      else {
        for (j = 0; j < this.items.length && !fed; j++) {
          src = this.items[j];
          if (POWER_SOURCES[src.type] && src.spec.wires && src.spec.wires.indexOf(it.spec.id) >= 0 && active(src)) fed = true;
        }
      }
      it.fed = fed;
      it.running = fed && it.switchOn !== false;
      if (it.type === 'bulb') it.powered = it.running;
      if (it.running) anyRunning = true;
    }
    if (live && anyRunning !== this.powered) this.fx.push({ type: anyRunning ? 'powerOn' : 'powerOff' });
    this.powered = anyRunning;
  };

  Sim.prototype.start = function () { this.state = 'running'; };

  Sim.prototype.step = function () {
    if (this.state === 'build') return;
    Engine.update(this.engine, STEP_MS);
    this.frame++;
    this.updateLight(this.state === 'running');
    if (this.state !== 'running') return;

    // Goal check: the target must stay inside the goal for half a second.
    var t = this.target, g = this.goal;
    if (t && t.type === 'bulb') {
      // Light-bulb goal: keep it lit for half a second.
      this.goalFrames = t.powered ? this.goalFrames + 1 : 0;
      if (this.goalFrames >= 30) {
        this.state = 'won';
        this.fx.push({ type: 'win', x: t.spec.x, y: t.spec.y });
      }
    } else if (t && g && !t.popped) {
      var p = t.bodies[0].position, r = g.goalRect;
      if (p.x > r.x && p.x < r.x + r.w && p.y > r.y && p.y < r.y + r.h) this.goalFrames++;
      else this.goalFrames = 0;
      // A goal marked "touch" only needs to be reached once (for things flying past it).
      if (this.goalFrames >= (g.spec.touch ? 1 : 30)) {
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
    WIND_LENGTH: WIND_LENGTH, WIND_WIDTH: WIND_WIDTH, BALLS: BALLS,
    POWER_SOURCES: POWER_SOURCES, POWERED: POWERED, SWITCHABLE: SWITCHABLE, TIEABLE: TIEABLE, POPPABLE: POPPABLE,
    LIGHT_RANGE: LIGHT_RANGE, LENS_FOCUS: LENS_FOCUS, PANEL_NEED: PANEL_NEED,
    Sim: Sim, runHeadless: runHeadless, Matter: Matter
  };
});
