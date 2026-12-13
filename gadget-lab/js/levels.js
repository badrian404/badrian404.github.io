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
  return [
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
      solution: [{ type: 'plank', x: 740, y: 180, angle: -30 }]
    },
    {
      name: 'Watch the Spikes',
      goal: 'Get the balloon to the star without popping it!',
      tip: 'A tilted plank above a balloon makes it slide sideways as it floats up.',
      target: 'balloon',
      parts: [
        { type: 'wall', x: 500, y: 12, w: 1000, h: 24 },
        { type: 'spikes', x: 210, y: 34, w: 420, h: 20 },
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
        { type: 'wall', x: 800, y: 230, w: 16, h: 120 },
        { type: 'wall', x: 940, y: 230, w: 16, h: 120 },
        { type: 'gate', id: 'door', x: 870, y: 290, w: 124, h: 14 },
        { type: 'ball', id: 'ball', x: 870, y: 260 },
        { type: 'basket', x: 870, y: 570, w: 130, h: 90 }
      ],
      tools: { conveyor: 1, trampoline: 1, plank: 1 },
      solution: [
        { type: 'conveyor', x: 140, y: 152, angle: 0, dir: 1 },
        { type: 'trampoline', x: 320, y: 210, angle: 0 }
      ]
    }
  ];
});
