// Where tools/solve.js should look for answers: one entry per part to place.
// x/y are ranges, a = allowed angles, dir = conveyor directions.
const A15 = [-45, -30, -15, 0, 15, 30, 45];
module.exports = {
  'Seesaw Launch': [
    { type: 'plank', x: [700, 790], y: [80, 320], a: [-15, -30, -45] }
  ],
  'The Big Machine': [
    { type: 'conveyor', x: [90, 170], y: [150, 152], a: [0], dir: [1] },
    { type: 'trampoline', x: [260, 400], y: [180, 560], a: [-15, 0, 15] }
  ],
  'Zig Zag': [
    { type: 'plank', x: [60, 250], y: [120, 280], a: [15, 30, 45] },
    { type: 'plank', x: [240, 540], y: [340, 480], a: [-45, -30, -15, 0] }
  ],
  'Bounce House': [
    { type: 'trampoline', x: [220, 390], y: [500, 560], a: [-15, 0, 15] },
    { type: 'trampoline', x: [460, 670], y: [500, 560], a: [-15, 0, 15] }
  ],
  'Up the Belt': [
    { type: 'conveyor', x: [80, 260], y: [420, 560], a: [-45, -30, -15], dir: [1] }
  ],
  'Fan Push': [
    { type: 'fan', x: [140, 300], y: [260, 270], a: [0] }
  ],
  'Balloon Maze': [
    { type: 'fan', x: [30, 220], y: [440, 540], a: [0] },
    { type: 'fan', x: [600, 960], y: [260, 400], a: [180] }
  ],
  'Bowling Strike': [
    { type: 'plank', x: [220, 420], y: [220, 370], a: [0, 15, 30, 45] },
    { type: 'plank', x: [240, 480], y: [200, 370], a: [0, 15, 30] }
  ],
  'Ceiling Button': [
    { type: 'fan', x: [30, 260], y: [400, 540], a: [0] }
  ],
  'Gatekeeper': [
    { type: 'plank', x: [60, 260], y: [150, 520], a: [15, 30, 45] }
  ],
  'Long Jump': [
    { type: 'trampoline', x: [410, 630], y: [500, 560], a: [-15, 0, 15] }
  ],
  'Heavy Helper': [
    { type: 'bowling', x: [500, 650], y: [60, 420] }
  ],
  'Belt and Boing': [
    { type: 'conveyor', x: [200, 440], y: [220, 232], a: [0], dir: [1] },
    { type: 'trampoline', x: [500, 620], y: [500, 560], a: [-15, 0, 15] }
  ],
  'Balloon Rescue': [
    { type: 'fan', x: [30, 260], y: [360, 540], a: [0] },
    { type: 'plank', x: [520, 800], y: [60, 300], a: A15 }
  ],
  'Domino Button': [
    { type: 'plank', x: [60, 250], y: [120, 300], a: [15, 30, 45] },
    { type: 'plank', x: [200, 400], y: [200, 300], a: [0, 15, 30] }
  ],
  'Conveyor Loop': [
    { type: 'conveyor', x: [230, 400], y: [180, 182], a: [0], dir: [1] },
    { type: 'conveyor', x: [520, 840], y: [360, 362], a: [0], dir: [-1] }
  ],
  'Bridge Builder': [
    { type: 'crate', x: [330, 330], y: [430, 470] },
    { type: 'crate', x: [330, 330], y: [370, 410] },
    { type: 'plank', x: [520, 580], y: [410, 450], a: [0, 15] }
  ],
  'Trampoline Tower': [
    { type: 'trampoline', x: [220, 400], y: [500, 560], a: [-15, 0, 15] },
    { type: 'trampoline', x: [380, 600], y: [350, 362], a: [-15, 0, 15] }
  ],
  'Spike Alley': [
    { type: 'fan', x: [30, 200], y: [440, 540], a: [0] },
    { type: 'fan', x: [300, 560], y: [400, 540], a: [0] },
    { type: 'plank', x: [150, 700], y: [380, 460], a: [-15, 0, 15] }
  ],
  'Domino Express': [
    { type: 'conveyor', x: [100, 200], y: [310, 312], a: [0], dir: [1] },
    { type: 'plank', x: [320, 340], y: [314, 320], a: [0] }
  ],
  'Fan Switch': [
    { type: 'conveyor', x: [90, 170], y: [160, 162], a: [0], dir: [1] },
    { type: 'trampoline', x: [280, 440], y: [180, 560], a: [-15, 0, 15] }
  ],
  'Grand Finale': [
    { type: 'conveyor', x: [90, 170], y: [140, 142], a: [0], dir: [1] },
    { type: 'trampoline', x: [260, 380], y: [180, 560], a: [-15, 0, 15] },
    { type: 'fan', x: [420, 620], y: [540, 545], a: [0] }
  ]
};
