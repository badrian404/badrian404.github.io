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
  ],
  'Lights On!': [
    { type: 'solar', x: [120, 440], y: [220, 380], a: [60, 75, 90, 105, 120] }
  ],
  'Focus!': [
    { type: 'lens', x: [150, 690], y: [280, 320], a: [75, 90, 105] }
  ],
  'Burn the Rope': [
    { type: 'lens', x: [150, 580], y: [130, 170], a: [75, 90, 105] }
  ],
  'Electric Car': [
    { type: 'solar', x: [560, 900], y: [80, 160], a: [0, 45, 90, 135] }
  ],
  'Bouncy Castle': [
    { type: 'plank', x: [60, 300], y: [150, 540], a: [-45, -30, -15, 0, 15, 30, 45] }
  ],
  'Beach Day': [
    { type: 'fan', x: [30, 110], y: [210, 220], a: [0] }
  ],
  'Lamp Switch': [
    { type: 'plank', x: [120, 320], y: [320, 540], a: [15, 30, 45] }
  ],
  'Motor Whack': [
    { type: 'motor', x: [300, 470], y: [400, 520], a: [-30, -15, 0, 15, 30], dir: [1, -1] }
  ],
  'Steel Drop': [
    { type: 'lens', x: [150, 580], y: [90, 110], a: [75, 90, 105] }
  ],
  'Power Plant': [
    { type: 'lens', x: [150, 540], y: [90, 110], a: [75, 90, 105] },
    { type: 'solar', x: [600, 900], y: [260, 340], a: [45, 90, 135] }
  ],
  'Ball Factory 1': [{ type: 'plank', x: [200, 360], y: [150, 260], a: [0, 15, 30, 45] }],
  'Ball Factory 2': [{ type: 'conveyor', x: [540, 720], y: [270, 272], a: [0], dir: [1] }],
  'Ball Factory 3': [{ type: 'plank', x: [600, 800], y: [480, 550], a: [15, 30, 45] }],
  'Ball Factory 4': [{ type: 'plank', x: [240, 430], y: [400, 500], a: [-15, -30, -45] }],
  'Power Station 1': [{ type: 'lens', x: [150, 540], y: [70, 90], a: [75, 90, 105] }],
  'Power Station 2': [{ type: 'plank', x: [420, 600], y: [300, 440], a: [0, 15, 30, 45] }],
  'Power Station 3': [{ type: 'lens', x: [560, 800], y: [190, 210], a: [75, 90, 105] }],
  'Power Station 4': [{ type: 'motor', x: [800, 990], y: [420, 540], a: [-30, -15, 0, 15, 30], dir: [1, -1] }],
  'Balloon Express 1': [{ type: 'fan', x: [20, 120], y: [440, 540], a: [0] }],
  'Balloon Express 2': [{ type: 'plank', x: [280, 420], y: [200, 280], a: [0, 15, 30, 45] }],
  'Balloon Express 3': [{ type: 'plank', x: [520, 640], y: [200, 540], a: [-45, -30, -15, 0, 15, 30, 45] }],
  'Balloon Express 4': [{ type: 'plank', x: [820, 960], y: [200, 460], a: [-15, -30, -45] }],
  'Bounce Brigade 1': [{ type: 'trampoline', x: [40, 100], y: [460, 560], a: [-15, 0, 15, 30, 45] }],
  'Bounce Brigade 2': [{ type: 'plank', x: [330, 470], y: [180, 440], a: [0, -15, -30, -45] }],
  'Bounce Brigade 3': [{ type: 'conveyor', x: [560, 650], y: [310, 312], a: [0], dir: [1] }],
  'Bounce Brigade 4': [{ type: 'lens', x: [810, 900], y: [140, 160], a: [75, 90, 105] }],
  'Mega Machine 1': [{ type: 'conveyor', x: [90, 140], y: [240, 242], a: [0], dir: [1] }],
  'Mega Machine 2': [{ type: 'lens', x: [310, 360], y: [290, 310], a: [75, 90, 105] }],
  'Mega Machine 3': [{ type: 'trampoline', x: [520, 620], y: [470, 560], a: [-45, -30, -15, 0, 15, 30] }],
  'Mega Machine 4': [{ type: 'solar', x: [760, 940], y: [100, 140], a: [0, 45, 90, 135] }],
  'Belt Bounce': [{ type: 'conveyor', x: [100, 360], y: [200, 202], a: [0], dir: [1] }, { type: 'trampoline', x: [560, 730], y: [500, 560], a: [-15, 0, 15, 30] }],
  'Prickly Rescue': [{ type: 'fan', x: [30, 260], y: [400, 540], a: [0] }, { type: 'plank', x: [460, 720], y: [80, 320], a: [-15, -30, -45] }],
  'Power Swing': [{ type: 'lens', x: [150, 560], y: [90, 110], a: [75, 90, 105] }],
  'Gate Crasher': [{ type: 'plank', x: [60, 260], y: [150, 500], a: [15, 30, 45] }, { type: 'plank', x: [180, 420], y: [380, 540], a: [-15, -30, 0, 15, 30] }],
  'Beach Bounce': [{ type: 'fan', x: [30, 110], y: [210, 220], a: [0] }, { type: 'trampoline', x: [280, 500], y: [470, 560], a: [-30, -15, 0, 15, 30] }],
  'Pinball': [{ type: 'plank', x: [60, 320], y: [140, 540], a: [-45, -30, -15, 0, 15, 30, 45] }, { type: 'plank', x: [250, 700], y: [140, 540], a: [-45, -30, -15, 0, 15, 30, 45] }],
  'Slam Dunk': [{ type: 'plank', x: [700, 790], y: [80, 320], a: [-15, -30, -45] }, { type: 'plank', x: [150, 650], y: [150, 450], a: [-45, -30, -15, 0, 15, 30, 45] }],
  'Road Trip': [{ type: 'plank', x: [400, 560], y: [310, 400], a: [0, 15, 30] }],
  'Spin Cycle': [{ type: 'motor', x: [300, 470], y: [400, 520], a: [-30, -15, 0, 15, 30], dir: [1, -1] }, { type: 'solar', x: [120, 400], y: [60, 120], a: [0, 45, 90, 135] }],
  'Zig Zag Zag': [{ type: 'plank', x: [60, 250], y: [120, 230], a: [15, 30, 45] }, { type: 'plank', x: [300, 600], y: [280, 450], a: [-45, -30, -15, 0] }, { type: 'plank', x: [200, 600], y: [200, 450], a: [-45, -30, -15, 0, 15] }],
  'Uphill Battle': [{ type: 'conveyor', x: [60, 220], y: [440, 560], a: [-45, -30, -15], dir: [1] }, { type: 'conveyor', x: [150, 320], y: [300, 470], a: [-45, -30, -15, 0], dir: [1] }],
  'Balloon Maze 2': [{ type: 'fan', x: [30, 200], y: [460, 540], a: [0] }, { type: 'fan', x: [600, 960], y: [330, 420], a: [180] }, { type: 'plank', x: [200, 420], y: [190, 280], a: [-15, -30, -45] }],
  'Light Switch Car': [{ type: 'plank', x: [120, 320], y: [320, 540], a: [15, 30, 45] }, { type: 'solar', x: [150, 600], y: [200, 300], a: [45, 90, 135] }],
  'Burn and Bounce': [{ type: 'lens', x: [200, 480], y: [110, 130], a: [75, 90, 105] }, { type: 'trampoline', x: [440, 620], y: [500, 560], a: [-15, 0, 15, 30, 45] }],
  'Moving Day': [{ type: 'lens', x: [150, 560], y: [90, 110], a: [75, 90, 105] }, { type: 'plank', x: [430, 520], y: [330, 380], a: [0, 15, 30] }],
  'Expert Finale': [{ type: 'conveyor', x: [80, 190], y: [140, 142], a: [0], dir: [1] }, { type: 'lens', x: [200, 620], y: [390, 410], a: [75, 90, 105] }],
  'Bounce House 2': [{ type: 'trampoline', x: [220, 360], y: [500, 560], a: [-15, 0, 15, 30] }, { type: 'trampoline', x: [420, 640], y: [500, 560], a: [-15, 0, 15, 30] }],
  'Cannonball': [{ type: 'plank', x: [200, 400], y: [220, 420], a: [0, 15, 30, 45] }, { type: 'trampoline', x: [300, 540], y: [500, 560], a: [-15, 0, 15, 30, 45] }],
  'Bouncy Stairs': [{ type: 'plank', x: [60, 600], y: [100, 540], a: [-45, -30, -15, 0, 15, 30, 45] }, { type: 'plank', x: [300, 740], y: [100, 540], a: [-45, -30, -15, 0, 15, 30, 45] }],
  'Electric Strike': [{ type: 'solar', x: [600, 920], y: [100, 140], a: [0, 45, 90, 135] }, { type: 'plank', x: [230, 320], y: [314, 330], a: [0, 15] }]
};
