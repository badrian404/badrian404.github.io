/*
 * Gadget Lab levels.
 * World is 1000 x 600, the ground top is at y = 570. Angles are in degrees
 * (positive = clockwise). "tools" is what the player gets in the toolbox.
 * "solution" is one known answer: the tests check it works, and the Hint
 * button shows its parts one at a time.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.GADGET_LEVELS = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  var LEVELS = [
    {
      name: 'First Roll',
      goal: 'Get the red ball into the basket!',
      tip: 'Drag the plank onto the board. Tap it, then use the turn button to tilt it.',
      target: 'ball',
      parts: [
        { type: 'wall', x: 160, y: 170, w: 220, h: 16, angle: 15 },
        { type: 'ball', id: 'ball', x: 80, y: 120 },
        { type: 'basket', x: 580, y: 570, w: 130, h: 100 }
      ],
      tools: { plank: 1 },
      solution: [{ type: 'plank', x: 280, y: 320, angle: 15 }]
    },
    {
      name: 'Boing!',
      goal: 'The wall is too tall. Bounce the ball over it!',
      tip: 'Trampolines make things jump. Try putting one in the ball’s path.',
      target: 'ball',
      parts: [
        { type: 'wall', x: 120, y: 330, w: 260, h: 16, angle: 25 },
        { type: 'ball', id: 'ball', x: 40, y: 270 },
        { type: 'wall', x: 560, y: 470, w: 24, h: 200 },
        { type: 'basket', x: 730, y: 570, w: 170, h: 90 }
      ],
      tools: { trampoline: 1 },
      solution: [{ type: 'trampoline', x: 360, y: 560, angle: 0 }]
    },
    {
      name: 'Wake Up, Ball!',
      goal: 'The ball is napping on the shelf. Move it into the basket!',
      tip: 'A conveyor belt carries things. Tap it and press the arrows button to change its direction.',
      target: 'ball',
      parts: [
        { type: 'wall', x: 640, y: 300, w: 440, h: 16 },
        { type: 'ball', id: 'ball', x: 720, y: 220 },
        { type: 'basket', x: 260, y: 570, w: 130, h: 90 }
      ],
      tools: { conveyor: 1 },
      solution: [{ type: 'conveyor', x: 640, y: 282, angle: 0, dir: -1 }]
    },
    {
      name: 'Windy Day',
      goal: 'Help the balloon float up to the star!',
      tip: 'Balloons float up. A fan can blow them sideways.',
      target: 'balloon',
      parts: [
        { type: 'wall', x: 500, y: 12, w: 1000, h: 24 },
        { type: 'wall', x: 230, y: 300, w: 460, h: 16 },
        { type: 'balloon', id: 'balloon', x: 200, y: 520 },
        { type: 'goal', x: 830, y: 105, w: 300, h: 160 }
      ],
      tools: { fan: 1 },
      solution: [{ type: 'fan', x: 80, y: 440, angle: 0 }]
    },
    {
      name: 'Domino Run',
      goal: 'Knock down the dominoes so the last one pushes the ball in!',
      tip: 'Tilt the plank a lot, so the bowling ball rolls fast into the first domino.',
      target: 'ball',
      parts: [
        { type: 'bowling', id: 'bowl', x: 110, y: 40 },
        { type: 'wall', x: 385, y: 330, w: 690, h: 16 },
        { type: 'domino', x: 530, y: 282 },
        { type: 'domino', x: 568, y: 282 },
        { type: 'domino', x: 606, y: 282 },
        { type: 'domino', x: 644, y: 282 },
        { type: 'domino', x: 682, y: 282 },
        { type: 'ball', id: 'ball', x: 721, y: 304 },
        { type: 'basket', x: 770, y: 570, w: 150, h: 90 }
      ],
      tools: { plank: 2 },
      solution: [{ type: 'plank', x: 160, y: 200, angle: 30 }]
    },
    {
      name: 'Trapdoor',
      goal: 'Hit the red button to open the trapdoor!',
      tip: 'The bowling ball is heavy. Use planks to roll it onto the button.',
      target: 'ball',
      parts: [
        { type: 'bowling', id: 'bowl', x: 120, y: 40 },
        { type: 'button', id: 'btn', x: 560, y: 564, triggers: ['door'] },
        { type: 'wall', x: 740, y: 230, w: 16, h: 120 },
        { type: 'wall', x: 880, y: 230, w: 16, h: 120 },
        { type: 'gate', id: 'door', x: 810, y: 290, w: 124, h: 14 },
        { type: 'ball', id: 'ball', x: 810, y: 260 },
        { type: 'basket', x: 810, y: 570, w: 130, h: 90 }
      ],
      tools: { plank: 2 },
      solution: [
        { type: 'plank', x: 180, y: 220, angle: 30 },
        { type: 'plank', x: 380, y: 470, angle: 15 }
      ]
    },
    {
      name: 'Seesaw Launch',
      goal: 'Drop the bowling ball on the seesaw to launch the red ball!',
      tip: 'The bowling ball has to land on the high end of the seesaw.',
      target: 'ball',
      parts: [
        { type: 'bowling', id: 'bowl', x: 760, y: 40 },
        { type: 'seesaw', id: 'saw', x: 500, y: 522, angle: -20 },
        { type: 'wall', x: 370, y: 555, w: 12, h: 30 },
        { type: 'ball', id: 'ball', x: 410, y: 520 },
        { type: 'basket', x: 130, y: 570, w: 190, h: 90 }
      ],
      tools: { plank: 2 },
      solution: [{ type: 'plank', x: 750, y: 130, angle: -45 }]
    },
    {
      name: 'Watch the Spikes',
      goal: 'Get the balloon to the star without popping it!',
      tip: 'A tilted plank above a balloon makes it slide sideways as it floats up.',
      target: 'balloon',
      parts: [
        { type: 'wall', x: 500, y: 12, w: 1000, h: 24 },
        { type: 'spikes', x: 210, y: 34, w: 420, h: 20, angle: 180 },
        { type: 'balloon', id: 'balloon', x: 360, y: 520 },
        { type: 'goal', x: 730, y: 110, w: 520, h: 160 }
      ],
      tools: { plank: 2, fan: 1 },
      solution: [{ type: 'plank', x: 400, y: 300, angle: -30 }]
    },
    {
      name: 'Button Breeze',
      goal: 'Turn on the fan to blow the balloon to the star!',
      tip: 'The red button turns on the fan. Make the ball land on the button.',
      target: 'balloon',
      parts: [
        { type: 'wall', x: 500, y: 12, w: 1000, h: 24 },
        { type: 'wall', x: 330, y: 300, w: 380, h: 16 },
        { type: 'balloon', id: 'balloon', x: 400, y: 330 },
        { type: 'fan', id: 'fan', x: 165, y: 340, angle: 0, on: false },
        { type: 'wall', x: 165, y: 470, w: 20, h: 210 },
        { type: 'wall', x: 730, y: 210, w: 16, h: 380 },
        { type: 'wall', x: 845, y: 200, w: 190, h: 16, angle: 10 },
        { type: 'ball', id: 'ball', x: 780, y: 160 },
        { type: 'button', id: 'btn', x: 830, y: 564, triggers: ['fan'] },
        { type: 'wall', x: 765, y: 550, w: 14, h: 40 },
        { type: 'goal', x: 625, y: 110, w: 190, h: 160 }
      ],
      tools: { plank: 1, trampoline: 1 },
      solution: [{ type: 'plank', x: 920, y: 340, angle: -15 }]
    },
    {
      name: 'Mind the Gap',
      goal: 'The ball keeps falling in the hole. Build a bridge!',
      tip: 'Drop crates into the hole until it is full.',
      target: 'ball',
      parts: [
        { type: 'wall', x: 130, y: 300, w: 280, h: 16, angle: 28 },
        { type: 'ball', id: 'ball', x: 30, y: 210 },
        { type: 'wall', x: 378, y: 478, w: 245, h: 186 },
        { type: 'wall', x: 530, y: 527, w: 60, h: 88 },
        { type: 'wall', x: 660, y: 483, w: 200, h: 176 },
        { type: 'basket', x: 880, y: 570, w: 160, h: 90 }
      ],
      tools: { crate: 2 },
      solution: [
        { type: 'crate', x: 530, y: 459 },
        { type: 'crate', x: 530, y: 411 }
      ]
    },
    {
      name: 'The Big Machine',
      goal: 'Wake up the blue ball and use it to open the trapdoor!',
      tip: 'Conveyor first, then a trampoline to get over the wall.',
      target: 'ball',
      parts: [
        { type: 'wall', x: 150, y: 170, w: 240, h: 16 },
        { type: 'ball', id: 'blue', x: 90, y: 90 },
        { type: 'wall', x: 420, y: 410, w: 24, h: 320 },
        { type: 'button', id: 'btn', x: 690, y: 564, triggers: ['door'] },
        { type: 'wall', x: 597, y: 530, w: 130, h: 14, angle: 25 },
        { type: 'wall', x: 755, y: 540, w: 70, h: 14, angle: -25 },
        { type: 'wall', x: 800, y: 230, w: 16, h: 120 },
        { type: 'wall', x: 940, y: 230, w: 16, h: 120 },
        { type: 'wall', x: 870, y: 163, w: 156, h: 14 },
        { type: 'gate', id: 'door', x: 870, y: 290, w: 124, h: 14 },
        { type: 'ball', id: 'ball', x: 870, y: 260 },
        { type: 'basket', x: 870, y: 570, w: 130, h: 90 }
      ],
      tools: { conveyor: 1, trampoline: 1, plank: 1 },
      solution: [
        { type: 'conveyor', x: 150, y: 150, angle: 0, dir: 1 },
        { type: 'trampoline', x: 310, y: 230, angle: 15 }
      ]
    },
    {
      name: 'Zig Zag',
      goal: 'The shelf is in the way! Zig-zag the ball around it.',
      tip: 'One plank sends the ball right, another sends it back left under the shelf.',
      target: 'ball',
      parts: [
        { type: 'ball', id: 'ball', x: 90, y: 40 },
        { type: 'wall', x: 140, y: 300, w: 280, h: 16 },
        { type: 'basket', x: 150, y: 570, w: 200, h: 90 }
      ],
      tools: { plank: 2 },
      solution: [
        { type: 'plank', x: 110, y: 140, angle: 15 },
        { type: 'plank', x: 350, y: 410, angle: -15 }
      ]
    },
    {
      name: 'Bounce House',
      goal: 'Two walls this time! Bounce, bounce, basket!',
      tip: 'One trampoline before each wall.',
      target: 'ball',
      parts: [
        { type: 'wall', x: 120, y: 330, w: 260, h: 16, angle: 25 },
        { type: 'ball', id: 'ball', x: 40, y: 270 },
        { type: 'wall', x: 420, y: 480, w: 24, h: 180 },
        { type: 'wall', x: 700, y: 480, w: 24, h: 180 },
        { type: 'basket', x: 880, y: 570, w: 150, h: 90 }
      ],
      tools: { trampoline: 2 },
      solution: [
        { type: 'trampoline', x: 310, y: 500, angle: 0 },
        { type: 'trampoline', x: 620, y: 510, angle: 0 }
      ]
    },
    {
      name: 'Up the Belt',
      goal: 'The ball fell in a hole. Carry it up and out!',
      tip: 'Conveyor belts can go uphill. Tilt one in the hole.',
      target: 'ball',
      parts: [
        { type: 'ball', id: 'ball', x: 150, y: 60 },
        { type: 'wall', x: 490, y: 520, w: 380, h: 100 },
        { type: 'basket', x: 800, y: 570, w: 170, h: 90 }
      ],
      tools: { conveyor: 1 },
      solution: [{ type: 'conveyor', x: 200, y: 470, angle: -15, dir: 1 }]
    },
    {
      name: 'Fan Push',
      goal: 'The ball won’t roll by itself. Blow it off the shelf!',
      tip: 'Put a fan on the shelf, behind the ball.',
      target: 'ball',
      parts: [
        { type: 'wall', x: 400, y: 300, w: 560, h: 16 },
        { type: 'ball', id: 'ball', x: 330, y: 260 },
        { type: 'basket', x: 900, y: 570, w: 170, h: 90 }
      ],
      tools: { fan: 1 },
      solution: [{ type: 'fan', x: 290, y: 270, angle: 0 }]
    },
    {
      name: 'Balloon Maze',
      goal: 'Guide the balloon through the maze to the star!',
      tip: 'One fan blows it right, the other blows it back left.',
      target: 'balloon',
      parts: [
        { type: 'wall', x: 500, y: 12, w: 1000, h: 24 },
        { type: 'wall', x: 250, y: 420, w: 500, h: 16 },
        { type: 'wall', x: 700, y: 230, w: 600, h: 16 },
        { type: 'balloon', id: 'balloon', x: 200, y: 530 },
        { type: 'goal', x: 160, y: 110, w: 300, h: 160 }
      ],
      tools: { fan: 2 },
      solution: [
        { type: 'fan', x: 40, y: 480, angle: 0 },
        { type: 'fan', x: 910, y: 310, angle: 180 }
      ]
    },
    {
      name: 'Bowling Strike',
      goal: 'Knock the crate into the basket with the bowling ball!',
      tip: 'Get the bowling ball up onto the crate’s shelf.',
      target: 'crate',
      parts: [
        { type: 'wall', x: 140, y: 170, w: 220, h: 16, angle: 15 },
        { type: 'bowling', id: 'bowl', x: 70, y: 116 },
        { type: 'wall', x: 575, y: 380, w: 450, h: 16 },
        { type: 'crate', id: 'crate', x: 760, y: 348 },
        { type: 'basket', x: 870, y: 570, w: 150, h: 90 }
      ],
      tools: { plank: 2 },
      solution: [
        { type: 'plank', x: 310, y: 250, angle: 45 },
        { type: 'plank', x: 410, y: 330, angle: 15 }
      ]
    },
    {
      name: 'Ceiling Button',
      goal: 'The button is on the ceiling! Who can reach it?',
      tip: 'Balloons float up. Get the balloon out from under the shelf.',
      target: 'ball',
      parts: [
        { type: 'wall', x: 500, y: 12, w: 1000, h: 24 },
        { type: 'button', id: 'btn', x: 640, y: 30, angle: 180, triggers: ['door'] },
        { type: 'wall', x: 250, y: 380, w: 500, h: 16 },
        { type: 'balloon', id: 'balloon', x: 250, y: 520 },
        { type: 'wall', x: 820, y: 250, w: 16, h: 120 },
        { type: 'wall', x: 960, y: 250, w: 16, h: 120 },
        { type: 'gate', id: 'door', x: 890, y: 310, w: 124, h: 14 },
        { type: 'ball', id: 'ball', x: 890, y: 280 },
        { type: 'basket', x: 890, y: 570, w: 140, h: 90 }
      ],
      tools: { fan: 1 },
      solution: [{ type: 'fan', x: 30, y: 490, angle: 0 }]
    },
    {
      name: 'Gatekeeper',
      goal: 'The ball is waiting at the gate. Open it!',
      tip: 'Roll the bowling ball over the red button.',
      target: 'ball',
      parts: [
        { type: 'bowling', id: 'bowl', x: 120, y: 40 },
        { type: 'button', id: 'btn', x: 450, y: 564, triggers: ['gate'] },
        { type: 'wall', x: 750, y: 300, w: 300, h: 16, angle: 15 },
        { type: 'ball', id: 'ball', x: 660, y: 240 },
        { type: 'gate', id: 'gate', x: 893, y: 290, w: 14, h: 90 },
        { type: 'basket', x: 920, y: 570, w: 120, h: 90 }
      ],
      tools: { plank: 1 },
      solution: [{ type: 'plank', x: 110, y: 390, angle: 15 }]
    },
    {
      name: 'Long Jump',
      goal: 'Jump the ball across the big gap!',
      tip: 'Something bouncy at the bottom of the gap could help!',
      target: 'ball',
      parts: [
        { type: 'wall', x: 120, y: 240, w: 240, h: 16, angle: 28 },
        { type: 'ball', id: 'ball', x: 30, y: 170 },
        { type: 'wall', x: 200, y: 450, w: 400, h: 240 },
        { type: 'wall', x: 820, y: 450, w: 360, h: 240 },
        { type: 'basket', x: 860, y: 330, w: 150, h: 70 }
      ],
      tools: { trampoline: 1 },
      solution: [{ type: 'trampoline', x: 500, y: 500, angle: 15 }]
    },
    {
      name: 'Heavy Helper',
      goal: 'Launch the red ball with the seesaw!',
      tip: 'This time YOU drop the bowling ball. Where should it land?',
      target: 'ball',
      parts: [
        { type: 'seesaw', id: 'saw', x: 500, y: 522, angle: -20 },
        { type: 'wall', x: 370, y: 555, w: 12, h: 30 },
        { type: 'ball', id: 'ball', x: 410, y: 520 },
        { type: 'basket', x: 130, y: 570, w: 190, h: 90 }
      ],
      tools: { bowling: 1 },
      solution: [{ type: 'bowling', x: 580, y: 130 }]
    },
    {
      name: 'Belt and Boing',
      goal: 'Get the sleepy ball over the big wall!',
      tip: 'A conveyor gets it moving, a trampoline gets it over.',
      target: 'ball',
      parts: [
        { type: 'wall', x: 300, y: 250, w: 400, h: 16 },
        { type: 'ball', id: 'ball', x: 350, y: 150 },
        { type: 'wall', x: 640, y: 440, w: 24, h: 260 },
        { type: 'basket', x: 850, y: 570, w: 160, h: 90 }
      ],
      tools: { conveyor: 1, trampoline: 1 },
      solution: [
        { type: 'conveyor', x: 440, y: 220, angle: 0, dir: 1 },
        { type: 'trampoline', x: 540, y: 550, angle: 0 }
      ]
    },
    {
      name: 'Balloon Rescue',
      goal: 'Float the balloon up to the button, but watch the spikes!',
      tip: 'Blow the balloon out from under the shelf. A plank can steer it.',
      target: 'ball',
      parts: [
        { type: 'wall', x: 500, y: 12, w: 1000, h: 24 },
        { type: 'spikes', x: 280, y: 34, w: 560, h: 20, angle: 180 },
        { type: 'button', id: 'btn', x: 640, y: 30, angle: 180, triggers: ['door'] },
        { type: 'wall', x: 300, y: 330, w: 600, h: 16 },
        { type: 'balloon', id: 'balloon', x: 150, y: 520 },
        { type: 'wall', x: 820, y: 250, w: 16, h: 120 },
        { type: 'wall', x: 960, y: 250, w: 16, h: 120 },
        { type: 'gate', id: 'door', x: 890, y: 310, w: 124, h: 14 },
        { type: 'ball', id: 'ball', x: 890, y: 280 },
        { type: 'basket', x: 890, y: 570, w: 140, h: 90 }
      ],
      tools: { fan: 1, plank: 1 },
      solution: [
        { type: 'fan', x: 40, y: 500, angle: 0 },
        { type: 'plank', x: 710, y: 170, angle: 15 }
      ]
    },
    {
      name: 'Domino Button',
      goal: 'Make the last domino fall on the button!',
      tip: 'Start the domino chain with the bowling ball.',
      target: 'ball',
      parts: [
        { type: 'bowling', id: 'bowl', x: 100, y: 40 },
        { type: 'wall', x: 400, y: 330, w: 720, h: 16 },
        { type: 'domino', x: 440, y: 282 },
        { type: 'domino', x: 478, y: 282 },
        { type: 'domino', x: 516, y: 282 },
        { type: 'domino', x: 554, y: 282 },
        { type: 'domino', x: 592, y: 282 },
        { type: 'button', id: 'btn', x: 680, y: 316, triggers: ['door'] },
        { type: 'wall', x: 810, y: 200, w: 16, h: 120 },
        { type: 'wall', x: 950, y: 200, w: 16, h: 120 },
        { type: 'gate', id: 'door', x: 880, y: 260, w: 124, h: 14 },
        { type: 'ball', id: 'ball', x: 880, y: 230 },
        { type: 'basket', x: 880, y: 570, w: 140, h: 90 }
      ],
      tools: { plank: 2 },
      solution: [
        { type: 'plank', x: 110, y: 170, angle: 15 },
        { type: 'plank', x: 210, y: 260, angle: 30 }
      ]
    },
    {
      name: 'Conveyor Loop',
      goal: 'Send the ball right, then back left to the basket!',
      tip: 'Two conveyors going opposite ways.',
      target: 'ball',
      parts: [
        { type: 'wall', x: 400, y: 200, w: 500, h: 16 },
        { type: 'ball', id: 'ball', x: 300, y: 110 },
        { type: 'wall', x: 550, y: 380, w: 600, h: 16 },
        { type: 'basket', x: 160, y: 570, w: 180, h: 90 }
      ],
      tools: { conveyor: 2 },
      solution: [
        { type: 'conveyor', x: 310, y: 180, angle: 0, dir: 1 },
        { type: 'conveyor', x: 730, y: 360, angle: 0, dir: -1 }
      ]
    },
    {
      name: 'Bridge Builder',
      goal: 'Two holes in the road! Fix them both.',
      tip: 'Crates fill the small hole. A tilted plank makes a slide across the wide one.',
      target: 'ball',
      parts: [
        { type: 'wall', x: 70, y: 260, w: 180, h: 16, angle: 28 },
        { type: 'ball', id: 'ball', x: 25, y: 200 },
        { type: 'wall', x: 220, y: 478, w: 160, h: 186 },
        { type: 'wall', x: 330, y: 527, w: 60, h: 88 },
        { type: 'wall', x: 420, y: 478, w: 120, h: 186 },
        { type: 'wall', x: 690, y: 520, w: 140, h: 100 },
        { type: 'basket', x: 860, y: 570, w: 160, h: 90 }
      ],
      tools: { crate: 2, plank: 1 },
      solution: [
        { type: 'crate', x: 330, y: 450 },
        { type: 'crate', x: 330, y: 390 },
        { type: 'plank', x: 570, y: 440, angle: 15 }
      ]
    },
    {
      name: 'Trampoline Tower',
      goal: 'The basket is way up high. Bounce up step by step!',
      tip: 'Bounce onto the middle shelf first. Tilt the top trampoline so it throws the ball at the basket.',
      target: 'ball',
      parts: [
        { type: 'wall', x: 120, y: 330, w: 260, h: 16, angle: 25 },
        { type: 'ball', id: 'ball', x: 40, y: 270 },
        { type: 'wall', x: 490, y: 380, w: 260, h: 16 },
        { type: 'wall', x: 850, y: 268, w: 260, h: 16 },
        { type: 'basket', x: 860, y: 260, w: 170, h: 70 }
      ],
      tools: { trampoline: 2 },
      solution: [
        { type: 'trampoline', x: 330, y: 510, angle: 0 },
        { type: 'trampoline', x: 490, y: 350, angle: 15 }
      ]
    },
    {
      name: 'Spike Alley',
      goal: 'Sneak the balloon under the spiky shelf to the star!',
      tip: 'Keep the balloon low with a plank and fans.',
      target: 'balloon',
      parts: [
        { type: 'wall', x: 500, y: 12, w: 1000, h: 24 },
        { type: 'spikes', x: 320, y: 34, w: 640, h: 20, angle: 180 },
        { type: 'wall', x: 570, y: 330, w: 300, h: 16 },
        { type: 'spikes', x: 570, y: 348, w: 300, h: 20, angle: 180 },
        { type: 'balloon', id: 'balloon', x: 120, y: 530 },
        { type: 'goal', x: 840, y: 120, w: 300, h: 180 }
      ],
      tools: { fan: 2, plank: 1 },
      solution: [
        { type: 'fan', x: 70, y: 490, angle: 0 },
        { type: 'fan', x: 350, y: 420, angle: 0 },
        { type: 'plank', x: 610, y: 420, angle: 0 }
      ]
    },
    {
      name: 'Domino Express',
      goal: 'Get the bowling ball across the gap to the dominoes!',
      tip: 'A conveyor to start it, a plank to bridge the gap.',
      target: 'ball',
      parts: [
        { type: 'bowling', id: 'bowl', x: 110, y: 90 },
        { type: 'wall', x: 170, y: 330, w: 260, h: 16 },
        { type: 'wall', x: 545, y: 330, w: 370, h: 16 },
        { type: 'domino', x: 530, y: 282 },
        { type: 'domino', x: 568, y: 282 },
        { type: 'domino', x: 606, y: 282 },
        { type: 'domino', x: 644, y: 282 },
        { type: 'domino', x: 682, y: 282 },
        { type: 'ball', id: 'ball', x: 721, y: 304 },
        { type: 'basket', x: 790, y: 570, w: 150, h: 90 }
      ],
      tools: { conveyor: 1, plank: 1 },
      solution: [
        { type: 'conveyor', x: 150, y: 310, angle: 0, dir: 1 },
        { type: 'plank', x: 330, y: 310, angle: 0 }
      ]
    },
    {
      name: 'Fan Switch',
      goal: 'Press the button to switch on the fan!',
      tip: 'Wake up the blue ball, bounce it over the wall onto the button.',
      target: 'ball',
      parts: [
        { type: 'wall', x: 150, y: 180, w: 240, h: 16 },
        { type: 'ball', id: 'blue', x: 90, y: 100 },
        { type: 'wall', x: 470, y: 450, w: 24, h: 240 },
        { type: 'button', id: 'btn', x: 640, y: 564, triggers: ['fan'] },
        { type: 'wall', x: 545, y: 525, w: 140, h: 14, angle: 25 },
        { type: 'wall', x: 735, y: 525, w: 140, h: 14, angle: -25 },
        { type: 'wall', x: 805, y: 250, w: 270, h: 16 },
        { type: 'wall', x: 820, y: 150, w: 360, h: 16 },
        { type: 'fan', id: 'fan', x: 700, y: 217, angle: 0, on: false },
        { type: 'ball', id: 'ball', x: 770, y: 224 },
        { type: 'basket', x: 900, y: 570, w: 160, h: 90 }
      ],
      tools: { conveyor: 1, trampoline: 1 },
      solution: [
        { type: 'conveyor', x: 100, y: 160, angle: 0, dir: 1 },
        { type: 'trampoline', x: 310, y: 520, angle: 15 }
      ]
    },
    {
      name: 'Grand Finale',
      goal: 'The biggest machine of all! Get the ball to the star.',
      tip: 'Conveyor, trampoline, button... then a fan to blow the ball up the hill.',
      target: 'ball',
      parts: [
        { type: 'wall', x: 150, y: 160, w: 240, h: 16 },
        { type: 'ball', id: 'ball', x: 100, y: 80 },
        { type: 'wall', x: 400, y: 395, w: 24, h: 350 },
        { type: 'button', id: 'btn', x: 560, y: 564, triggers: ['gate'] },
        { type: 'wall', x: 701, y: 530, w: 190, h: 16, angle: -30 },
        { type: 'wall', x: 890, y: 525, w: 220, h: 90 },
        { type: 'gate', id: 'gate', x: 805, y: 422, w: 14, h: 96 },
        { type: 'goal', x: 905, y: 430, w: 170, h: 100 }
      ],
      tools: { conveyor: 1, trampoline: 1, fan: 1 },
      solution: [
        { type: 'conveyor', x: 160, y: 140, angle: 0, dir: 1 },
        { type: 'trampoline', x: 280, y: 190, angle: 15 },
        { type: 'fan', x: 480, y: 540, angle: 0 }
      ]
    },
    {
      name: 'Lights On!',
      goal: 'Light up the bulb! Solar panels turn light into electricity.',
      tip: 'Put the solar panel in the lamp’s beam, close to the lamp.',
      target: 'bulb',
      parts: [
        { type: 'lamp', x: 80, y: 300, angle: 0 },
        { type: 'wall', x: 470, y: 300, w: 24, h: 220 },
        { type: 'wall', x: 820, y: 200, w: 140, h: 16 },
        { type: 'bulb', id: 'bulb', x: 820, y: 168 }
      ],
      tools: { solar: 1 },
      solution: [{ type: 'solar', x: 420, y: 330, angle: 60 }]
    },
    {
      name: 'Focus!',
      goal: 'The solar panel is too far from the lamp. Make the light stronger!',
      tip: 'A magnifier squeezes light into a bright spot. Put the spot on the panel.',
      target: 'bulb',
      parts: [
        { type: 'lamp', x: 80, y: 300, angle: 0 },
        { type: 'solar', x: 720, y: 300, angle: 90 },
        { type: 'wall', x: 860, y: 200, w: 120, h: 16 },
        { type: 'bulb', id: 'bulb', x: 860, y: 168 }
      ],
      tools: { lens: 1 },
      solution: [{ type: 'lens', x: 560, y: 290, angle: 75 }]
    },
    {
      name: 'Burn the Rope',
      goal: 'The ball is hanging on a rope. Burn the rope to drop it!',
      tip: 'Plain light is not hot enough. Focus the beam right on the rope.',
      target: 'ball',
      parts: [
        { type: 'lamp', x: 70, y: 150, angle: 0 },
        { type: 'ball', id: 'ball', x: 600, y: 300 },
        { type: 'rope', x: 600, y: 30, holds: 'ball' },
        { type: 'wall', x: 660, y: 400, w: 200, h: 16, angle: 20 },
        { type: 'basket', x: 870, y: 570, w: 170, h: 90 }
      ],
      tools: { lens: 1 },
      solution: [{ type: 'lens', x: 470, y: 140, angle: 90 }]
    },
    {
      name: 'Electric Car',
      goal: 'Power up the car so it pushes the ball into the basket!',
      tip: 'The car runs on electricity. Catch the lamp’s light with a solar panel.',
      target: 'ball',
      parts: [
        { type: 'wall', x: 300, y: 450, w: 600, h: 240 },
        { type: 'car', x: 120, y: 304 },
        { type: 'ball', id: 'ball', x: 520, y: 312 },
        { type: 'lamp', x: 950, y: 120, angle: 180 },
        { type: 'basket', x: 720, y: 570, w: 160, h: 90 }
      ],
      tools: { solar: 1 },
      solution: [{ type: 'solar', x: 660, y: 110, angle: 90 }]
    },
    {
      name: 'Bouncy Castle',
      goal: 'This little ball is SUPER bouncy. Bounce it into the high basket!',
      tip: 'A tilted plank changes which way the ball bounces.',
      target: 'b',
      parts: [
        { type: 'bouncy', id: 'b', x: 100, y: 60 },
        { type: 'wall', x: 790, y: 440, w: 300, h: 16 },
        { type: 'basket', x: 800, y: 432, w: 170, h: 70 }
      ],
      tools: { plank: 1 },
      solution: [{ type: 'plank', x: 100, y: 160, angle: 45 }]
    },
    {
      name: 'Beach Day',
      goal: 'Beach balls are big and light. Blow it all the way to the basket!',
      tip: 'A fan behind the beach ball sends it flying.',
      target: 'b',
      parts: [
        { type: 'wall', x: 130, y: 250, w: 260, h: 16 },
        { type: 'beachball', id: 'b', x: 160, y: 212 },
        { type: 'wall', x: 480, y: 450, w: 24, h: 240 },
        { type: 'basket', x: 820, y: 570, w: 180, h: 90 }
      ],
      tools: { fan: 1 },
      solution: [{ type: 'fan', x: 90, y: 210, angle: 0 }]
    },
    {
      name: 'Lamp Switch',
      goal: 'The lamp is off! Switch it on to light the bulb.',
      tip: 'Roll the heavy steel ball onto the red button.',
      target: 'bulb',
      parts: [
        { type: 'lamp', id: 'lamp', x: 80, y: 250, angle: 0, on: false },
        { type: 'solar', x: 330, y: 250, angle: 90 },
        { type: 'wall', x: 620, y: 150, w: 120, h: 16 },
        { type: 'bulb', id: 'bulb', x: 620, y: 118 },
        { type: 'steel', id: 's', x: 200, y: 40 },
        { type: 'button', id: 'btn', x: 640, y: 564, triggers: ['lamp'] }
      ],
      tools: { plank: 1 },
      solution: [{ type: 'plank', x: 210, y: 360, angle: 45 }]
    },
    {
      name: 'Motor Whack',
      goal: 'Use an electric motor to whack the ball over the wall!',
      tip: 'Put the motor where the ball stops. Tap it to change which way it spins.',
      target: 'ball',
      parts: [
        { type: 'wall', x: 120, y: 330, w: 260, h: 16, angle: 25 },
        { type: 'ball', id: 'ball', x: 40, y: 270 },
        { type: 'lamp', x: 60, y: 90, angle: 0 },
        { type: 'solar', x: 250, y: 90, angle: 90 },
        { type: 'wall', x: 500, y: 450, w: 24, h: 240 },
        { type: 'basket', x: 790, y: 570, w: 180, h: 90 }
      ],
      tools: { motor: 1 },
      solution: [{ type: 'motor', x: 330, y: 420, angle: 15, dir: 1 }]
    },
    {
      name: 'Steel Drop',
      goal: 'Drop the steel ball on the seesaw to launch the basketball up to the star!',
      tip: 'Burn the rope with focused light. The steel ball must land on the high end.',
      target: 'bb',
      parts: [
        { type: 'lamp', x: 70, y: 100, angle: 0 },
        { type: 'steel', id: 's', x: 600, y: 160 },
        { type: 'rope', x: 600, y: 30, holds: 's' },
        { type: 'seesaw', id: 'saw', x: 500, y: 522, angle: -20 },
        { type: 'wall', x: 370, y: 555, w: 12, h: 30 },
        { type: 'basketball', id: 'bb', x: 412, y: 512 },
        { type: 'goal', x: 410, y: 230, w: 200, h: 150, touch: true }
      ],
      tools: { lens: 1 },
      solution: [{ type: 'lens', x: 470, y: 100, angle: 105 }]
    },
    {
      name: 'Power Plant',
      goal: 'The biggest power machine! Get the red ball into the basket.',
      tip: 'Burn the rope, the steel ball hits the button, the second lamp turns on... catch its light!',
      target: 'ball',
      parts: [
        { type: 'lamp', x: 70, y: 100, angle: 0 },
        { type: 'steel', id: 's', x: 560, y: 160 },
        { type: 'rope', x: 560, y: 30, holds: 's' },
        { type: 'button', id: 'btn', x: 560, y: 564, triggers: ['lampB'] },
        { type: 'lamp', id: 'lampB', x: 950, y: 300, angle: 180, on: false },
        { type: 'wall', x: 190, y: 500, w: 380, h: 140 },
        { type: 'car', x: 80, y: 404 },
        { type: 'ball', id: 'ball', x: 330, y: 412 },
        { type: 'basket', x: 460, y: 570, w: 120, h: 90 }
      ],
      tools: { lens: 1, solar: 1 },
      solution: [
        { type: 'lens', x: 430, y: 110, angle: 90 },
        { type: 'solar', x: 720, y: 280, angle: 45 }
      ]
    },
    {
      name: 'Belt Bounce', goal: 'Wake the ball, then bounce it over the tall wall!', tip: 'Conveyor on the shelf, trampoline in front of the wall.',
      target: 'ball',
      parts: [
        { type: 'wall', x: 220, y: 220, w: 440, h: 16 },
        { type: 'ball', id: 'ball', x: 120, y: 120 },
        { type: 'wall', x: 760, y: 420, w: 24, h: 300 },
        { type: 'basket', x: 900, y: 570, w: 160, h: 90 }
      ],
      tools: { conveyor: 1, trampoline: 1 }, solution: [
        { type: 'conveyor', x: 140, y: 200, angle: 0, dir: 1 },
        { type: 'trampoline', x: 580, y: 510, angle: 0 }
      ]
    },
    {
      name: 'Prickly Rescue', goal: 'Get the balloon to the ceiling button without popping it!', tip: 'Blow it out with the fan, then steer it past the spikes with a plank.',
      target: 'ball',
      parts: [
        { type: 'wall', x: 500, y: 12, w: 1000, h: 24 },
        { type: 'spikes', x: 280, y: 34, w: 560, h: 20, angle: 180 },
        { type: 'button', x: 640, y: 30, angle: 180, triggers: ['door'] },
        { type: 'wall', x: 250, y: 380, w: 500, h: 16 },
        { type: 'balloon', id: 'balloon', x: 250, y: 520 },
        { type: 'wall', x: 820, y: 250, w: 16, h: 120 },
        { type: 'wall', x: 960, y: 250, w: 16, h: 120 },
        { type: 'gate', id: 'door', x: 890, y: 310, w: 124, h: 14 },
        { type: 'ball', id: 'ball', x: 890, y: 280 },
        { type: 'basket', x: 890, y: 570, w: 140, h: 90 }
      ],
      tools: { fan: 1, plank: 1 }, solution: [
        { type: 'fan', x: 30, y: 500, angle: 0 },
        { type: 'plank', x: 500, y: 220, angle: -15 }
      ]
    },
    {
      name: 'Power Swing', goal: 'Power the motor so it flings the ball into the basket!', tip: 'The panel is far from the lamp. Focus the light.',
      target: 'ball',
      parts: [
        { type: 'lamp', x: 60, y: 100, angle: 0 },
        { type: 'solar', x: 600, y: 100, angle: 90 },
        { type: 'motor', x: 400, y: 450, angle: 0, dir: -1 },
        { type: 'ball', id: 'ball', x: 456, y: 425 },
        { type: 'basket', x: 265, y: 570, w: 160, h: 80 }
      ],
      tools: { lens: 1 }, solution: [{ type: 'lens', x: 440, y: 100, angle: 105 }]
    },
    {
      name: 'Gate Crasher', goal: 'Open the gate! But there is a block in the way.', tip: 'Two planks: one to start the bowling ball, one to hop the block.',
      target: 'ball',
      parts: [
        { type: 'bowling', id: 'bowl', x: 120, y: 40 },
        { type: 'wall', x: 300, y: 540, w: 20, h: 60 },
        { type: 'button', x: 450, y: 564, triggers: ['gate'] },
        { type: 'wall', x: 750, y: 300, w: 300, h: 16, angle: 15 },
        { type: 'ball', id: 'ball', x: 660, y: 240 },
        { type: 'gate', id: 'gate', x: 893, y: 290, w: 14, h: 90 },
        { type: 'basket', x: 920, y: 570, w: 120, h: 90 }
      ],
      tools: { plank: 2 }, solution: [
        { type: 'plank', x: 120, y: 400, angle: 15 },
        { type: 'plank', x: 210, y: 490, angle: 0 }
      ]
    },
    {
      name: 'Beach Bounce', goal: 'Blow the beach ball, bounce it, and land it in the high basket!', tip: 'Fan on the shelf, trampoline below.',
      target: 'b',
      parts: [
        { type: 'wall', x: 130, y: 250, w: 260, h: 16 },
        { type: 'beachball', id: 'b', x: 160, y: 212 },
        { type: 'wall', x: 520, y: 420, w: 24, h: 300 },
        { type: 'wall', x: 860, y: 358, w: 260, h: 16 },
        { type: 'basket', x: 860, y: 350, w: 200, h: 70 }
      ],
      tools: { fan: 1, trampoline: 1 }, solution: [
        { type: 'fan', x: 100, y: 210, angle: 0 },
        { type: 'trampoline', x: 350, y: 470, angle: 0 }
      ]
    },
    {
      name: 'Pinball', goal: 'Bounce the bouncy ball over the tall pillar into the basket!', tip: 'Use planks like pinball flippers.',
      target: 'b',
      parts: [
        { type: 'bouncy', id: 'b', x: 100, y: 60 },
        { type: 'wall', x: 450, y: 445, w: 24, h: 250 },
        { type: 'basket', x: 760, y: 570, w: 160, h: 80 }
      ],
      tools: { plank: 2 }, solution: [
        { type: 'plank', x: 90, y: 200, angle: 15 },
        { type: 'plank', x: 280, y: 230, angle: 15 }
      ]
    },
    {
      name: 'Slam Dunk', goal: 'Launch the basketball into the basket with the seesaw!', tip: 'The steel ball must land hard on the high end.',
      target: 'bb',
      parts: [
        { type: 'steel', id: 'st', x: 760, y: 40 },
        { type: 'seesaw', x: 500, y: 522, angle: -20 },
        { type: 'wall', x: 370, y: 555, w: 12, h: 30 },
        { type: 'basketball', id: 'bb', x: 412, y: 512 },
        { type: 'basket', x: 130, y: 570, w: 190, h: 90 }
      ],
      tools: { plank: 2 }, solution: [
        { type: 'plank', x: 760, y: 120, angle: -30 },
        { type: 'plank', x: 430, y: 270, angle: 45 }
      ]
    },
    {
      name: 'Road Trip', goal: 'Drive the car across the gap to push the ball in!', tip: 'Make a slide from the top road down to the lower road.',
      target: 'ball',
      parts: [
        { type: 'wall', x: 200, y: 330, w: 400, h: 16 },
        { type: 'battery', x: 40, y: 308 },
        { type: 'car', x: 120, y: 304 },
        { type: 'wall', x: 720, y: 388, w: 400, h: 16 },
        { type: 'ball', id: 'ball', x: 870, y: 362 },
        { type: 'basket', x: 960, y: 570, w: 70, h: 70 }
      ],
      tools: { plank: 1 }, solution: [{ type: 'plank', x: 500, y: 330, angle: 0 }]
    },
    {
      name: 'Spin Cycle', goal: 'Build an electric motor machine to whack the ball over the wall!', tip: 'Solar panel in the light, motor where the ball stops.',
      target: 'ball',
      parts: [
        { type: 'wall', x: 120, y: 330, w: 260, h: 16, angle: 25 },
        { type: 'ball', id: 'ball', x: 40, y: 270 },
        { type: 'lamp', x: 60, y: 90, angle: 0 },
        { type: 'wall', x: 500, y: 450, w: 24, h: 240 },
        { type: 'basket', x: 790, y: 570, w: 180, h: 90 }
      ],
      tools: { motor: 1, solar: 1 }, solution: [
        { type: 'motor', x: 340, y: 420, angle: 15, dir: 1 },
        { type: 'solar', x: 220, y: 110, angle: 45 }
      ]
    },
    {
      name: 'Zig Zag Zag', goal: 'Right, left, and over the pillar into the basket!', tip: 'Plan the whole path before you build.',
      target: 'ball',
      parts: [
        { type: 'ball', id: 'ball', x: 90, y: 40 },
        { type: 'wall', x: 140, y: 250, w: 280, h: 16 },
        { type: 'wall', x: 330, y: 470, w: 20, h: 200 },
        { type: 'basket', x: 150, y: 570, w: 200, h: 90 }
      ],
      tools: { plank: 3 }, solution: [
        { type: 'plank', x: 110, y: 140, angle: 15 },
        { type: 'plank', x: 350, y: 310, angle: -45 },
        { type: 'plank', x: 390, y: 210, angle: 15 }
      ]
    },
    {
      name: 'Uphill Battle', goal: 'A big cliff is in the way. Carry the ball up and over it!', tip: 'Two uphill conveyors, one after the other.',
      target: 'ball',
      parts: [
        { type: 'ball', id: 'ball', x: 120, y: 60 },
        { type: 'wall', x: 510, y: 470, w: 380, h: 200 },
        { type: 'basket', x: 810, y: 570, w: 170, h: 90 }
      ],
      tools: { conveyor: 2 }, solution: [
        { type: 'conveyor', x: 130, y: 540, angle: -15, dir: 1 },
        { type: 'conveyor', x: 160, y: 320, angle: -15, dir: 1 }
      ]
    },
    {
      name: 'Balloon Maze 2', goal: 'A bigger maze! Guide the balloon to the star.', tip: 'Right, then left, then right again.',
      target: 'balloon',
      parts: [
        { type: 'wall', x: 500, y: 12, w: 1000, h: 24 },
        { type: 'wall', x: 250, y: 440, w: 500, h: 16 },
        { type: 'wall', x: 700, y: 300, w: 600, h: 16 },
        { type: 'wall', x: 190, y: 160, w: 380, h: 16 },
        { type: 'balloon', id: 'balloon', x: 200, y: 530 },
        { type: 'goal', x: 560, y: 90, w: 300, h: 120 }
      ],
      tools: { fan: 2, plank: 1 }, solution: [
        { type: 'fan', x: 60, y: 520, angle: 0 },
        { type: 'fan', x: 950, y: 360, angle: 180 },
        { type: 'plank', x: 280, y: 270, angle: -30 }
      ]
    },
    {
      name: 'Light Switch Car', goal: 'Turn on the lamp, then use its light to drive the car!', tip: 'Steel ball to the button, solar panel in the beam.',
      target: 'ball',
      parts: [
        { type: 'lamp', id: 'lamp', x: 80, y: 250, angle: 0, on: false },
        { type: 'steel', id: 's', x: 200, y: 40 },
        { type: 'button', x: 450, y: 564, triggers: ['lamp'] },
        { type: 'wall', x: 810, y: 400, w: 380, h: 16 },
        { type: 'car', x: 950, y: 374, dir: -1 },
        { type: 'ball', id: 'ball', x: 700, y: 382 },
        { type: 'basket', x: 555, y: 570, w: 100, h: 70 }
      ],
      tools: { plank: 1, solar: 1 }, solution: [
        { type: 'plank', x: 220, y: 490, angle: 15 },
        { type: 'solar', x: 270, y: 270, angle: 135 }
      ]
    },
    {
      name: 'Burn and Bounce', goal: 'Burn the rope, then bounce the ball over the wall!', tip: 'Magnifier for the rope, trampoline for the bounce.',
      target: 'ball',
      parts: [
        { type: 'lamp', x: 60, y: 120, angle: 0 },
        { type: 'ball', id: 'ball', x: 500, y: 260 },
        { type: 'rope', x: 500, y: 30, holds: 'ball' },
        { type: 'wall', x: 650, y: 420, w: 24, h: 300 },
        { type: 'basket', x: 850, y: 570, w: 160, h: 90 }
      ],
      tools: { lens: 1, trampoline: 1 }, solution: [
        { type: 'lens', x: 360, y: 120, angle: 105 },
        { type: 'trampoline', x: 510, y: 500, angle: 15 }
      ]
    },
    {
      name: 'Moving Day', goal: 'Power the car so it pushes the crate across the gap and into the basket!', tip: 'Focus the lamp on the far solar panel, and build a slide across the gap.',
      target: 'cr',
      parts: [
        { type: 'lamp', x: 60, y: 100, angle: 0 },
        { type: 'solar', x: 620, y: 100, angle: 90 },
        { type: 'wall', x: 200, y: 330, w: 400, h: 16 },
        { type: 'car', x: 80, y: 304 },
        { type: 'crate', id: 'cr', x: 330, y: 298 },
        { type: 'wall', x: 650, y: 388, w: 300, h: 16 },
        { type: 'basket', x: 870, y: 570, w: 130, h: 80 }
      ],
      tools: { lens: 1, plank: 1 }, solution: [
        { type: 'lens', x: 500, y: 90, angle: 105 },
        { type: 'plank', x: 480, y: 350, angle: 15 }
      ]
    },
    {
      name: 'Bounce House 2', goal: 'Two tall walls and a high basket. Bounce your way there!', tip: 'Tilt the trampolines to send the ball forward.',
      target: 'ball',
      parts: [
        { type: 'wall', x: 120, y: 330, w: 260, h: 16, angle: 25 },
        { type: 'ball', id: 'ball', x: 40, y: 270 },
        { type: 'wall', x: 380, y: 470, w: 24, h: 200 },
        { type: 'wall', x: 660, y: 470, w: 24, h: 200 },
        { type: 'wall', x: 880, y: 458, w: 200, h: 16 },
        { type: 'basket', x: 880, y: 450, w: 150, h: 70 }
      ],
      tools: { trampoline: 2 }, solution: [
        { type: 'trampoline', x: 270, y: 520, angle: -15 },
        { type: 'trampoline', x: 510, y: 500, angle: 15 }
      ]
    },
    {
      name: 'Cannonball', goal: 'Steel balls are heavy and don\u2019t bounce much. Get it over the wall!', tip: 'A plank to aim it, a trampoline to launch it.',
      target: 'st',
      parts: [
        { type: 'wall', x: 120, y: 200, w: 240, h: 16, angle: 20 },
        { type: 'steel', id: 'st', x: 40, y: 150 },
        { type: 'wall', x: 560, y: 470, w: 24, h: 200 },
        { type: 'basket', x: 820, y: 570, w: 180, h: 90 }
      ],
      tools: { plank: 1, trampoline: 1 }, solution: [
        { type: 'plank', x: 300, y: 330, angle: 45 },
        { type: 'trampoline', x: 460, y: 510, angle: 0 }
      ]
    },
    {
      name: 'Bouncy Stairs', goal: 'Bounce the little ball down the stairs into the basket!', tip: 'The bouncy ball goes everywhere. Use planks as walls and ramps.',
      target: 'b',
      parts: [
        { type: 'bouncy', id: 'b', x: 60, y: 60 },
        { type: 'wall', x: 150, y: 250, w: 300, h: 16 },
        { type: 'wall', x: 450, y: 380, w: 300, h: 16 },
        { type: 'wall', x: 760, y: 470, w: 20, h: 200 },
        { type: 'basket', x: 900, y: 570, w: 110, h: 70 }
      ],
      tools: { plank: 2 }, solution: [
        { type: 'plank', x: 90, y: 130, angle: 30 },
        { type: 'plank', x: 550, y: 350, angle: 15 }
      ]
    },
    {
      name: 'Electric Strike', goal: 'Use the electric car to knock down the dominoes!', tip: 'Catch the lamp\u2019s light. The car needs a bridge over the gap.',
      target: 'ball',
      parts: [
        { type: 'lamp', x: 960, y: 120, angle: 180 },
        { type: 'wall', x: 140, y: 330, w: 200, h: 16 },
        { type: 'car', x: 90, y: 304 },
        { type: 'wall', x: 520, y: 330, w: 420, h: 16 },
        { type: 'domino', x: 530, y: 282 },
        { type: 'domino', x: 568, y: 282 },
        { type: 'domino', x: 606, y: 282 },
        { type: 'domino', x: 644, y: 282 },
        { type: 'domino', x: 682, y: 282 },
        { type: 'ball', id: 'ball', x: 721, y: 304 },
        { type: 'basket', x: 790, y: 570, w: 150, h: 90 }
      ],
      tools: { solar: 1, plank: 1 }, solution: [
        { type: 'solar', x: 880, y: 130, angle: 45 },
        { type: 'plank', x: 250, y: 310, angle: 0 }
      ]
    },
    {
      name: 'Expert Finale', goal: 'One ball starts the light, the light frees the other ball!', tip: 'Conveyor to roll the blue ball onto the button, then focus the lamp on the rope.',
      target: 'r',
      parts: [
        { type: 'wall', x: 150, y: 160, w: 260, h: 16 },
        { type: 'ball', id: 'blue', x: 100, y: 80 },
        { type: 'button', x: 520, y: 564, triggers: ['lamp'] },
        { type: 'lamp', id: 'lamp', x: 60, y: 400, angle: 0, on: false },
        { type: 'ball', id: 'r', x: 760, y: 470 },
        { type: 'rope', x: 760, y: 250, holds: 'r' },
        { type: 'basket', x: 760, y: 570, w: 110, h: 60 }
      ],
      tools: { conveyor: 1, lens: 1 }, solution: [
        { type: 'conveyor', x: 130, y: 140, angle: 0, dir: 1 },
        { type: 'lens', x: 620, y: 400, angle: 105 }
      ]
    }
  ];

  // ---------- Big Builds: machines in stages ----------
  // Each machine is played in stages. Your parts from one stage come with you
  // to the next, and the goal you just reached turns into a trigger that starts
  // the next part of the machine. A part can say from which stage it appears
  // ("stage"), until which stage it stays ("until"), and from which stage its
  // "triggers" switch on ("triggersFrom").
  var CHAINS = [
    {
      id: 'factory', name: 'Ball Factory',
      parts: [
        { type: 'wall', x: 120, y: 100, w: 240, h: 16, angle: 15 },
        { type: 'ball', id: 'r', x: 40, y: 52 },
        { type: 'wall', x: 240, y: 290, w: 480, h: 16 },
        { type: 'basket', id: 'b1', x: 420, y: 282, w: 90, h: 70, triggersFrom: 2, triggers: ['g2'] },
        { stage: 2, type: 'wall', x: 560, y: 90, w: 16, h: 110 },
        { stage: 2, type: 'wall', x: 650, y: 90, w: 16, h: 110 },
        { stage: 2, type: 'gate', id: 'g2', x: 605, y: 150, w: 78, h: 12 },
        { stage: 2, type: 'basketball', id: 'bb', x: 605, y: 120 },
        { stage: 2, type: 'wall', x: 640, y: 290, w: 320, h: 16 },
        { stage: 2, type: 'wall', x: 890, y: 408, w: 160, h: 16 },
        { stage: 2, type: 'basket', id: 'b2', x: 890, y: 400, w: 120, h: 70, triggersFrom: 3, triggers: ['fan3'] },
        { stage: 3, type: 'fan', id: 'fan3', x: 965, y: 545, angle: 180, on: false },
        { stage: 3, type: 'beachball', id: 'beach', x: 870, y: 540 },
        { stage: 3, type: 'basket', id: 'b3', x: 520, y: 570, w: 160, h: 70, triggersFrom: 4, triggers: ['g4'] },
        { stage: 4, type: 'wall', x: 330, y: 345, w: 16, h: 90 },
        { stage: 4, type: 'wall', x: 420, y: 345, w: 16, h: 90 },
        { stage: 4, type: 'gate', id: 'g4', x: 375, y: 395, w: 78, h: 12 },
        { stage: 4, type: 'steel', id: 'st', x: 375, y: 370 },
        { stage: 4, type: 'seesaw', id: 'saw', x: 150, y: 522, angle: -20 },
        { stage: 4, type: 'wall', x: 20, y: 555, w: 12, h: 30 },
        { stage: 4, type: 'ball', id: 'r2', x: 60, y: 520 },
        { stage: 4, type: 'goal', id: 'star', x: 140, y: 380, w: 200, h: 120, touch: true }
      ],
      stages: [
        { goal: 'Stage 1: get the red ball into the basket.', tip: 'Catch the falling ball with a tilted plank.',
          target: 'r', goalId: 'b1', tools: { plank: 1 }, solution: [{ type: 'plank', x: 340, y: 190, angle: 0 }] },
        { goal: 'Stage 2: the basket opened a cage! Get the basketball into the next basket.', tip: 'The basketball needs a push along the shelf. Try a conveyor.',
          target: 'bb', goalId: 'b2', tools: { conveyor: 1 }, solution: [{ type: 'conveyor', x: 590, y: 270, angle: 0, dir: 1 }] },
        { goal: 'Stage 3: now a fan blows the beach ball. Get it into the low basket!', tip: 'The beach ball gets stuck at the basket wall. Give it a ramp.',
          target: 'beach', goalId: 'b3', tools: { plank: 1 }, solution: [{ type: 'plank', x: 680, y: 520, angle: 30 }] },
        { goal: 'Stage 4: the steel ball drops! Launch the red ball up to the star.', tip: 'Roll the steel ball onto the high end of the seesaw.',
          target: 'r2', goalId: 'star', tools: { plank: 1 }, solution: [{ type: 'plank', x: 360, y: 440, angle: -15 }] }
      ]
    },
    {
      id: 'power', name: 'Power Station',
      parts: [
        { type: 'lamp', x: 40, y: 80, angle: 0 },
        { type: 'solar', x: 560, y: 80, angle: 90 },
        { type: 'bulb', id: 'bulb1', x: 680, y: 60 },
        { stage: 2, type: 'wall', x: 210, y: 290, w: 420, h: 16 },
        { stage: 2, type: 'car', x: 60, y: 264 },
        { stage: 2, type: 'ball', id: 'r', x: 370, y: 272 },
        { stage: 2, type: 'wall', x: 620, y: 478, w: 150, h: 16 },
        { stage: 2, type: 'basket', id: 'b2', x: 620, y: 470, w: 110, h: 70, triggersFrom: 3, triggers: ['lampB'] },
        { stage: 3, type: 'lamp', id: 'lampB', x: 450, y: 200, angle: 0, on: false },
        { stage: 3, type: 'steel', id: 'st', x: 820, y: 330 },
        { stage: 3, type: 'rope', x: 820, y: 150, holds: 'st' },
        { stage: 3, type: 'basket', id: 'b3', x: 820, y: 570, w: 120, h: 80, triggersFrom: 4, triggers: ['g4'] },
        { stage: 4, type: 'wall', x: 885, y: 70, w: 16, h: 90 },
        { stage: 4, type: 'wall', x: 975, y: 70, w: 16, h: 90 },
        { stage: 4, type: 'gate', id: 'g4', x: 930, y: 120, w: 78, h: 12 },
        { stage: 4, type: 'ball', id: 'r4', x: 930, y: 95 },
        { stage: 4, type: 'goal', id: 'star', x: 540, y: 190, w: 240, h: 140, touch: true }
      ],
      stages: [
        { goal: 'Stage 1: light the bulb! The solar panel is far from the lamp.', tip: 'A magnifier makes the light strong enough.',
          target: 'bulb1', goalId: null, tools: { lens: 1 }, solution: [{ type: 'lens', x: 420, y: 80, angle: 75 }] },
        { goal: 'Stage 2: the power now runs a car! Get the red ball into the basket.', tip: 'The car pushes the ball off the shelf. Make it land in the basket.',
          target: 'r', goalId: 'b2', tools: { plank: 1 }, solution: [{ type: 'plank', x: 500, y: 350, angle: 15 }] },
        { goal: 'Stage 3: a second lamp switched on. Drop the steel ball into the basket!', tip: 'Burn the rope with focused light from the new lamp.',
          target: 'st', goalId: 'b3', tools: { lens: 1 }, solution: [{ type: 'lens', x: 690, y: 200, angle: 90 }] },
        { goal: 'Stage 4: a ball drops from the cage. Whack it up to the star!', tip: 'Electricity is already on, so a motor will spin. Put it where the ball lands.',
          target: 'r4', goalId: 'star', tools: { motor: 1 }, solution: [{ type: 'motor', x: 890, y: 470, angle: -15, dir: -1 }] }
      ]
    },
    {
      id: 'balloon', name: 'Balloon Express',
      parts: [
        { type: 'wall', x: 500, y: 12, w: 1000, h: 24 },
        { type: 'wall', x: 250, y: 380, w: 16, h: 380 },
        { type: 'wall', x: 500, y: 380, w: 16, h: 380 },
        { type: 'wall', x: 750, y: 380, w: 16, h: 380 },
        { type: 'wall', x: 90, y: 400, w: 180, h: 16 },
        { type: 'balloon', id: 'bl1', x: 100, y: 520 },
        { until: 1, type: 'goal', id: 'z1', x: 215, y: 95, w: 70, h: 110 },
        { stage: 2, type: 'button', id: 'cb1', x: 215, y: 30, angle: 180, triggers: ['g2'] },
        { stage: 2, type: 'wall', x: 290, y: 90, w: 12, h: 80 },
        { stage: 2, type: 'wall', x: 370, y: 90, w: 12, h: 80 },
        { stage: 2, type: 'gate', id: 'g2', x: 330, y: 135, w: 78, h: 12 },
        { stage: 2, type: 'ball', id: 'r', x: 330, y: 110 },
        { stage: 2, type: 'wall', x: 340, y: 300, w: 180, h: 16 },
        { stage: 2, type: 'basket', id: 'b2', x: 445, y: 570, w: 80, h: 70, triggersFrom: 3, triggers: ['g3'] },
        { stage: 3, type: 'wall', x: 522, y: 90, w: 12, h: 80 },
        { stage: 3, type: 'wall', x: 598, y: 90, w: 12, h: 80 },
        { stage: 3, type: 'gate', id: 'g3', x: 560, y: 135, w: 72, h: 12 },
        { stage: 3, type: 'bouncy', id: 'bo', x: 560, y: 115 },
        { stage: 3, type: 'wall', x: 690, y: 330, w: 120, h: 16 },
        { stage: 3, type: 'basket', id: 'b3', x: 690, y: 322, w: 80, h: 60, triggersFrom: 4, triggers: ['g4'] },
        { stage: 4, type: 'wall', x: 810, y: 530, w: 12, h: 80 },
        { stage: 4, type: 'wall', x: 940, y: 530, w: 12, h: 80 },
        { stage: 4, type: 'gate', id: 'g4', x: 875, y: 495, w: 124, h: 12 },
        { stage: 4, type: 'balloon', id: 'bl4', x: 875, y: 540 },
        { stage: 4, type: 'spikes', x: 835, y: 34, w: 170, h: 20, angle: 180 },
        { stage: 4, type: 'goal', id: 'z4', x: 965, y: 110, w: 70, h: 160 }
      ],
      stages: [
        { goal: 'Stage 1: float the balloon up to the star.', tip: 'Blow the balloon out from under the shelf with a fan.',
          target: 'bl1', goalId: 'z1', tools: { fan: 1 }, solution: [{ type: 'fan', x: 40, y: 450, angle: 0 }] },
        { goal: 'Stage 2: the balloon pressed a button and opened a cage! Get the ball into the basket.', tip: 'The ball stops on the shelf. A tilted plank keeps it rolling.',
          target: 'r', goalId: 'b2', tools: { plank: 1 }, solution: [{ type: 'plank', x: 330, y: 240, angle: 30 }] },
        { goal: 'Stage 3: a super-bouncy ball drops out! Bounce it into the basket on the ledge.', tip: 'A tilted plank changes which way the bouncy ball goes.',
          target: 'bo', goalId: 'b3', tools: { plank: 1 }, solution: [{ type: 'plank', x: 580, y: 200, angle: 30 }] },
        { goal: 'Stage 4: a balloon is let go. Get it past the spikes to the star!', tip: 'A tilted plank above the balloon makes it slide sideways.',
          target: 'bl4', goalId: 'z4', tools: { plank: 1 }, solution: [{ type: 'plank', x: 860, y: 350, angle: -45 }] }
      ]
    },
    {
      id: 'bounce', name: 'Bounce Brigade',
      parts: [
        { type: 'wall', x: 250, y: 380, w: 16, h: 380 },
        { type: 'wall', x: 500, y: 380, w: 16, h: 380 },
        { type: 'wall', x: 750, y: 380, w: 16, h: 380 },
        { type: 'ball', id: 'r', x: 60, y: 60 },
        { type: 'wall', x: 130, y: 470, w: 16, h: 200 },
        { type: 'basket', id: 'b1', x: 195, y: 570, w: 70, h: 70, triggersFrom: 2, triggers: ['g2'] },
        { stage: 2, type: 'wall', x: 402, y: 90, w: 12, h: 80 },
        { stage: 2, type: 'wall', x: 478, y: 90, w: 12, h: 80 },
        { stage: 2, type: 'gate', id: 'g2', x: 440, y: 135, w: 72, h: 12 },
        { stage: 2, type: 'steel', id: 'st', x: 440, y: 112 },
        { stage: 2, type: 'seesaw', id: 'saw', x: 375, y: 530, w: 190, angle: 20 },
        { stage: 2, type: 'basketball', id: 'bb', x: 445, y: 512 },
        { until: 2, type: 'goal', id: 'z2', x: 440, y: 329, w: 90, h: 58, touch: true },
        { stage: 3, type: 'button', id: 'bz', x: 440, y: 330, angle: 180, triggers: ['g3'] },
        { stage: 3, type: 'wall', x: 514, y: 90, w: 12, h: 80 },
        { stage: 3, type: 'wall', x: 606, y: 90, w: 12, h: 80 },
        { stage: 3, type: 'gate', id: 'g3', x: 560, y: 135, w: 90, h: 12 },
        { stage: 3, type: 'crate', id: 'cr', x: 560, y: 105 },
        { stage: 3, type: 'wall', x: 585, y: 330, w: 170, h: 16 },
        { stage: 3, type: 'basket', id: 'b3', x: 700, y: 570, w: 80, h: 60, triggersFrom: 4, triggers: ['lamp4'] },
        { stage: 4, type: 'lamp', id: 'lamp4', x: 780, y: 150, angle: 0, on: false },
        { stage: 4, type: 'beachball', id: 'beach', x: 960, y: 250 },
        { stage: 4, type: 'rope', x: 960, y: 60, holds: 'beach' },
        { stage: 4, type: 'basket', id: 'b4', x: 955, y: 570, w: 70, h: 60 }
      ],
      stages: [
        { goal: 'Stage 1: bounce the ball over the wall into the basket.', tip: 'Put a trampoline where the ball lands, tilted toward the wall.',
          target: 'r', goalId: 'b1', tools: { trampoline: 1 }, solution: [{ type: 'trampoline', x: 60, y: 510, angle: -15 }] },
        { goal: 'Stage 2: a steel ball drops! Launch the basketball up to the star.', tip: 'Steer the steel ball onto the high end of the seesaw.',
          target: 'bb', goalId: 'z2', tools: { plank: 1 }, solution: [{ type: 'plank', x: 470, y: 180, angle: -15 }] },
        { goal: 'Stage 3: the basketball hits a button and drops a crate. Get it into the basket!', tip: 'The crate sits still on the shelf. A conveyor moves it.',
          target: 'cr', goalId: 'b3', tools: { conveyor: 1 }, solution: [{ type: 'conveyor', x: 600, y: 310, angle: 0, dir: 1 }] },
        { goal: 'Stage 4: the crate switched on a lamp! Drop the beach ball into the last basket.', tip: 'Burn the rope with focused light.',
          target: 'beach', goalId: 'b4', tools: { lens: 1 }, solution: [{ type: 'lens', x: 820, y: 150, angle: 75 }] }
      ]
    },
    {
      id: 'mega', name: 'Mega Machine',
      parts: [
        { type: 'wall', x: 250, y: 380, w: 16, h: 380 },
        { type: 'wall', x: 500, y: 380, w: 16, h: 380 },
        { type: 'wall', x: 750, y: 380, w: 16, h: 380 },
        { type: 'ball', id: 'r', x: 60, y: 160 },
        { type: 'wall', x: 100, y: 260, w: 180, h: 16 },
        { type: 'basket', id: 'b1', x: 190, y: 570, w: 90, h: 70, triggersFrom: 2, triggers: ['lamp2'] },
        { stage: 2, type: 'lamp', id: 'lamp2', x: 270, y: 300, angle: 0, on: false },
        { stage: 2, type: 'steel', id: 'st', x: 460, y: 380 },
        { stage: 2, type: 'rope', x: 460, y: 200, holds: 'st' },
        { stage: 2, type: 'basket', id: 'b2', x: 455, y: 570, w: 70, h: 70, triggersFrom: 3, triggers: ['g3'] },
        { stage: 3, type: 'wall', x: 522, y: 90, w: 12, h: 80 },
        { stage: 3, type: 'wall', x: 598, y: 90, w: 12, h: 80 },
        { stage: 3, type: 'gate', id: 'g3', x: 560, y: 135, w: 72, h: 12 },
        { stage: 3, type: 'basketball', id: 'bb', x: 560, y: 107 },
        { stage: 3, type: 'wall', x: 640, y: 450, w: 20, h: 240 },
        { stage: 3, type: 'basket', id: 'b3', x: 705, y: 570, w: 70, h: 70, triggersFrom: 4, triggers: ['lamp4'] },
        { stage: 4, type: 'lamp', id: 'lamp4', x: 975, y: 120, angle: 180, on: false },
        { stage: 4, type: 'wall', x: 830, y: 520, w: 140, h: 100 },
        { stage: 4, type: 'car', x: 795, y: 444 },
        { stage: 4, type: 'ball', id: 'r4', x: 870, y: 452 },
        { stage: 4, type: 'basket', id: 'b4', x: 950, y: 570, w: 80, h: 60 }
      ],
      stages: [
        { goal: 'Stage 1: wake up the ball and drop it in the basket.', tip: 'A conveyor on the shelf gets the ball moving.',
          target: 'r', goalId: 'b1', tools: { conveyor: 1 }, solution: [{ type: 'conveyor', x: 100, y: 240, angle: 0, dir: 1 }] },
        { goal: 'Stage 2: a lamp switched on! Burn the rope to drop the steel ball.', tip: 'Focus the lamp\u2019s light on the rope with a magnifier.',
          target: 'st', goalId: 'b2', tools: { lens: 1 }, solution: [{ type: 'lens', x: 310, y: 300, angle: 90 }] },
        { goal: 'Stage 3: the cage opens! Bounce the basketball over the wall.', tip: 'A tilted trampoline under the basketball.',
          target: 'bb', goalId: 'b3', tools: { trampoline: 1 }, solution: [{ type: 'trampoline', x: 560, y: 520, angle: 0 }] },
        { goal: 'Stage 4: the last lamp is on. Power the car to push the ball home!', tip: 'Catch the light with a solar panel close to the lamp.',
          target: 'r4', goalId: 'b4', tools: { solar: 1 }, solution: [{ type: 'solar', x: 770, y: 110, angle: 90 }] }
      ]
    }

  ];

  function buildChains(levels, chains) {
    chains.forEach(function (ch) {
      var tools = {}, sol = [];
      ch.stages.forEach(function (st, k) {
        var n = k + 1, parts = [];
        Object.keys(st.tools).forEach(function (t) { tools[t] = (tools[t] || 0) + st.tools[t]; });
        ch.parts.forEach(function (p) {
          if (n < (p.stage || 1) || n > (p.until || 99)) return;
          var q = {};
          for (var key in p) if (key !== 'stage' && key !== 'until' && key !== 'triggersFrom') q[key] = p[key];
          if (p.triggersFrom && n < p.triggersFrom) delete q.triggers;
          parts.push(q);
        });
        var toolCopy = {};
        for (var t in tools) toolCopy[t] = tools[t];
        levels.push({
          name: ch.name + ' ' + n,
          chain: { id: ch.id, name: ch.name, stage: n, stages: ch.stages.length },
          goal: st.goal, tip: st.tip, target: st.target, goalId: st.goalId,
          parts: parts, tools: toolCopy,
          baseSolution: sol.slice(),
          solution: sol.concat(st.solution)
        });
        sol = sol.concat(st.solution);
      });
    });
  }
  buildChains(LEVELS, CHAINS);
  return LEVELS;
});
