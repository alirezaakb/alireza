// Alireza Akbari — résumé site
//
// Everything that moves runs on one 120 ms timer plus CSS transitions (no CSS animations), so it also plays
// when the system asks for reduced motion. Positions inside the picture are in % of the 1280 × 720 painting.
//
//   1. Data         traced from the picture
//   2. Helpers
//   3. Picture      the state of every moving part at tick t (pure function)
//   4. Cable        the painted cable continued down the page (pure function)
//   5. Snake        the game on the big monitor (pure functions)
//   6. Terminal     the commands it understands (pure function)
//   7. Page         builds the DOM pieces and wires everything up

'use strict';

// Lets the stylesheet tell "JavaScript is running" from "no JavaScript" before the first paint.
document.documentElement.classList.add('js');


/* ================================================================== 1. Data */

// Lit windows of the painted city: [left%, top%, width%, height%]
const CITY_WINDOWS = [
  [65.55, 56.25, 0.78, 0.97], [60.08, 58.06, 0.47, 1.39], [66.56, 58.47, 0.7, 1.53], [35.55, 59.31, 0.94, 1.53], [64.84, 59.72, 0.86, 1.25], [64.84, 62.08, 1.48, 1.53],
  [37.42, 63.06, 0.86, 1.39], [66.56, 64.31, 0.78, 1.39], [62.19, 65.56, 0.55, 1.11], [56.25, 65.69, 1.25, 0.69], [64.92, 66.11, 1.48, 1.53], [56.41, 67.08, 0.94, 0.83],
  [63.12, 68.06, 0.78, 1.39], [50.94, 68.19, 1.09, 1.25], [64.77, 68.19, 0.78, 1.25], [66.56, 68.19, 0.47, 0.97], [56.25, 68.75, 1.17, 0.69], [44.84, 70.14, 1.25, 1.67],
  [56.41, 70.42, 1.02, 0.56], [64.84, 70.42, 0.7, 0.69], [47.81, 71.11, 0.62, 1.11], [63.91, 71.81, 0.78, 1.25], [64.92, 71.94, 0.7, 1.39], [47.81, 74.03, 0.62, 1.67],
  [57.97, 74.03, 1.25, 0.56], [65, 74.03, 0.62, 1.67], [61.33, 74.72, 1.17, 1.25], [52.73, 75.42, 1.17, 0.56], [49.06, 76.11, 1.02, 0.56], [57.27, 76.11, 0.7, 1.39],
  [58.75, 76.11, 0.86, 1.11], [64.92, 76.67, 0.78, 1.11], [45.47, 76.94, 1.02, 1.11], [52.66, 77.08, 1.56, 0.83], [61.48, 77.08, 1.02, 0.83], [47.03, 77.5, 0.55, 1.81],
  [61.48, 78.61, 1.09, 1.11], [64.92, 79.44, 0.7, 1.67], [46.02, 80, 0.55, 0.83], [61.41, 80.69, 1.17, 1.25], [50.08, 81.25, 1.09, 1.67], [46.88, 82.64, 0.94, 0.42],
  [45.7, 82.92, 1.17, 1.81], [52.66, 83.06, 1.56, 0.69], [61.56, 84.03, 0.94, 1.11], [56.56, 84.44, 0.62, 1.25], [59.06, 85, 0.86, 1.25], [48.91, 85.14, 1.09, 0.97],
  [55, 85.83, 0.78, 1.39], [52.58, 86.53, 1.56, 1.25], [51.48, 86.94, 0.7, 1.39], [44.69, 87.92, 1.02, 1.11], [48.91, 89.17, 1.17, 0.83], [52.66, 89.72, 1.02, 0.97],
  [43.52, 90.14, 0.78, 1.39], [61.72, 90.42, 1.09, 0.56], [45.94, 90.83, 0.86, 1.11], [56.72, 92.08, 0.62, 1.25], [62.03, 92.22, 0.62, 0.42], [44.61, 92.5, 1.33, 1.53],
  [59.38, 92.5, 0.7, 1.67], [43.28, 92.64, 1.02, 1.25], [46.56, 93.47, 1.41, 1.53], [56.72, 93.89, 0.7, 1.53], [61.95, 94.03, 1.25, 0.69], [56.72, 95.97, 1.56, 1.67],
  [46.48, 96.53, 1.48, 1.25], [61.48, 96.81, 0.39, 0.42], [43.05, 97.08, 1.33, 1.53], [57.5, 98.19, 0.78, 0.69], [60, 98.19, 0.7, 0.69]
];

// Monitors in the two towers: [left%, top%, width%, height%, clip-path, colour (0 cyan, 1 amber, 2 magenta), clock, tower (0 left, 1 right)]
const TOWER_SCREENS = [
  [20.5, 2.9, 4.04, 19.81, 'polygon(5.8% 41.1%, 15.4% 7.3%, 21.2% 2.1%, 36.5% 3.5%, 79.8% 71.1%, 91.3% 92.0%, 94.2% 97.6%, 76.0% 97.9%, 49.0% 91.6%, 35.6% 86.1%, 16.3% 71.8%, 11.5% 65.2%, 7.7% 57.1%)', 0, 0, 0],
  [29.11, 20.91, 3.14, 16.91, 'polygon(7.4% 30.2%, 8.6% 21.6%, 12.3% 13.9%, 23.5% 2.4%, 44.4% 4.1%, 63.0% 9.4%, 88.9% 80.4%, 91.4% 90.2%, 92.6% 97.6%, 63.0% 93.9%, 39.5% 86.5%, 27.2% 73.1%, 16.0% 57.1%, 12.3% 47.8%, 7.4% 31.8%)', 1, 1, 0],
  [21.82, 39.89, 3.88, 8.97, 'polygon(87.0% 15.4%, 94.0% 83.8%, 83.0% 95.4%, 47.0% 84.6%, 29.0% 75.4%, 16.0% 66.9%, 6.0% 53.1%, 6.0% 33.1%, 14.0% 20.8%, 28.0% 10.8%, 52.0% 4.6%, 82.0% 10.0%)', 0, 2, 0],
  [30.12, 47.76, 2.8, 12.84, 'polygon(8.3% 15.1%, 12.5% 3.8%, 38.9% 3.2%, 59.7% 11.8%, 91.7% 95.7%, 25.0% 96.8%, 18.1% 76.9%, 11.1% 39.2%, 8.3% 19.9%)', 1, 3, 0],
  [76.32, -0.41, 3.03, 13.8, 'polygon(92.3% 3.0%, 79.5% 73.0%, 19.2% 97.0%, 7.7% 81.0%, 7.7% 72.5%, 10.3% 57.0%, 12.8% 43.0%, 20.5% 7.0%)', 0, 4, 1],
  [70.85, 12.97, 3.11, 13.11, 'polygon(75.0% 27.9%, 92.5% 67.9%, 80.0% 84.2%, 41.2% 96.8%, 21.2% 95.8%, 16.2% 84.2%, 10.0% 32.1%, 7.5% 10.0%, 20.0% 3.2%, 45.0% 7.9%, 60.0% 16.3%)', 1, 5, 1],
  [76.71, 20.84, 6.33, 19.46, 'polygon(94.5% 4.3%, 96.3% 11.7%, 93.3% 22.3%, 89.6% 30.5%, 84.0% 40.1%, 75.5% 54.3%, 65.0% 71.3%, 58.9% 81.2%, 11.0% 97.9%, 3.7% 94.0%, 9.8% 80.1%, 14.7% 70.9%, 20.2% 61.3%, 23.9% 55.3%, 33.1% 41.1%, 44.2% 25.9%, 53.4% 15.2%, 61.3% 11.0%, 74.2% 4.3%, 83.4% 2.1%)', 2, 6, 1],
  [68.4, 35.61, 3.92, 15.25, 'polygon(5.9% 89.6%, 12.9% 70.6%, 44.6% 13.6%, 87.1% 2.7%, 94.1% 20.8%, 92.1% 30.8%, 87.1% 45.2%, 84.2% 53.4%, 78.2% 68.8%, 72.3% 76.0%, 58.4% 86.0%, 46.5% 91.9%, 28.7% 96.8%, 10.9% 97.3%)', 1, 7, 1],
  [74.18, 53.28, 5.36, 18.22, 'polygon(92.0% 8.3%, 95.7% 14.4%, 91.3% 28.4%, 71.7% 80.7%, 63.0% 89.8%, 52.2% 93.9%, 31.2% 96.6%, 17.4% 97.7%, 5.1% 95.5%, 4.3% 79.5%, 9.4% 68.9%, 52.2% 10.6%, 58.0% 5.3%, 69.6% 2.3%, 83.3% 2.3%, 91.3% 7.2%)', 0, 8, 1],
  [67.12, 60.32, 2.87, 13.46, 'polygon(8.1% 87.7%, 40.5% 7.7%, 59.5% 3.1%, 78.4% 14.4%, 89.2% 24.1%, 91.9% 41.0%, 87.8% 53.8%, 79.7% 73.3%, 74.3% 82.1%, 58.1% 91.8%, 40.5% 96.9%, 14.9% 94.9%)', 1, 9, 1]
];

// Centre line of the painted cable, evenly spaced, in picture pixels
const CABLE = [
  [479.5, 491.9], [483.1, 490.9], [486.6, 489.8], [490.2, 488.9], [493.7, 487.9], [497.4, 487.1], [501, 486.5],
  [504.6, 485.9], [508.3, 485.5], [512, 485.1], [515.7, 484.8], [519.4, 484.4], [523, 484.1], [526.7, 483.8],
  [530.4, 483.5], [534.1, 483.3], [537.8, 483.1], [541.5, 482.9], [545.2, 482.7], [548.9, 482.6], [552.6, 482.5],
  [556.3, 482.4], [560, 482.3], [563.7, 482.3], [567.4, 482.4], [571.1, 482.6], [574.7, 482.9], [578.4, 483.4],
  [582.1, 483.9], [585.7, 484.5], [589.3, 485.2], [593, 485.9], [596.6, 486.7], [600.2, 487.6], [603.7, 488.6],
  [607.3, 489.6], [610.8, 490.7], [614.3, 491.8], [617.9, 492.9], [621.4, 494], [624.9, 495.1], [628.5, 496.2],
  [632, 497.4], [635.5, 498.5], [639, 499.7], [642.5, 501], [645.9, 502.2], [649.4, 503.6], [652.8, 504.9],
  [656.2, 506.3], [659.6, 507.8], [663, 509.3], [666.3, 510.9], [669.6, 512.6], [672.9, 514.4], [676.1, 516.2],
  [679.2, 518.1], [682.4, 520.1], [685.4, 522.2], [688.4, 524.3], [691.4, 526.6], [694.3, 528.9], [697.1, 531.3],
  [699.9, 533.7], [702.6, 536.2], [705.2, 538.8], [707.8, 541.5], [710.3, 544.2], [712.7, 547], [715.1, 549.8],
  [717.4, 552.7], [719.8, 555.6], [722, 558.5], [724.1, 561.5], [726.1, 564.6], [728, 567.8], [729.8, 571.1],
  [731.5, 574.4], [733, 577.7], [734.5, 581.1], [735.8, 584.5], [737.1, 588], [738.2, 591.6], [739.3, 595.1],
  [740.3, 598.6], [741.2, 602.2], [742.1, 605.8], [742.9, 609.4], [743.7, 613], [744.4, 616.7], [745.2, 620.3],
  [745.9, 623.9], [746.7, 627.5], [747.5, 631.1], [748.3, 634.7], [749.3, 638.3], [750.3, 641.9], [751.4, 645.4],
  [752.5, 648.9], [753.8, 652.4], [755, 655.9], [756.4, 659.3], [757.8, 662.7], [759.3, 666.1], [761, 669.4],
  [762.8, 672.6], [764.7, 675.8], [766.8, 678.8], [769.2, 681.7], [771.8, 684.2], [774.7, 686.5], [777.9, 688.5],
  [781.2, 690.1], [784.6, 691.5], [788.1, 692.7], [791.7, 693.6], [795.3, 694.3], [799, 694.8], [802.6, 695.3],
  [806.3, 695.7], [810, 696.1], [813.7, 696.4], [817.4, 696.7], [821, 696.9], [824.7, 697.2], [828.4, 697.5],
  [832.1, 698], [835.7, 698.5], [839.4, 699.1], [843, 699.8], [846.6, 700.7], [850.1, 701.8], [853.5, 703.2],
  [856.8, 704.9], [860, 706.8], [863, 708.9], [865.9, 711.3], [868.6, 713.8], [871.3, 716.4], [873.9, 719]
];
// the part where it leaves the painting at the bottom; the cable down the page continues from here
const CABLE_TAIL = CABLE.filter((p) => p[1] >= 680);

// Keys of the painted keyboard, row by row: [left%, top%, width%, height%, clip-path, key name]
const KEYS = [
  [17.457, 70.097, 3.094, 4.12, 'polygon(68.8% 98.3%, 60.9% 95.1%, 37.5% 66.8%, 1.3% 17.8%, 33.2% 1.7%, 55.5% 23.1%, 93.7% 71.7%, 98.7% 78.6%, 98.6% 87.3%, 89.6% 96.0%)', 'Escape'],
  [20.912, 68.923, 2.818, 3.699, 'polygon(90.1% 97.6%, 71.8% 98.1%, 63.2% 92.7%, 55.9% 85.4%, 31.4% 55.0%, 5.5% 19.8%, 1.4% 12.1%, 29.6% 1.9%, 36.8% 3.5%, 49.9% 18.3%, 85.1% 62.9%, 97.4% 80.0%, 98.6% 89.7%)', 'F1'],
  [22.387, 68.447, 2.663, 3.478, 'polygon(1.5% 8.7%, 29.7% 2.0%, 38.8% 5.8%, 55.7% 25.2%, 92.9% 72.8%, 98.5% 83.1%, 91.0% 95.6%, 79.0% 98.0%, 69.8% 96.4%, 58.9% 86.7%, 5.8% 16.9%)', 'F2'],
  [23.824, 67.964, 2.43, 3.347, 'polygon(90.1% 97.3%, 73.5% 97.9%, 65.0% 92.0%, 6.4% 21.6%, 1.6% 11.1%, 28.0% 2.1%, 47.6% 20.2%, 90.6% 71.5%, 98.4% 82.3%, 95.0% 95.1%)', 'F3'],
  [25.066, 67.619, 2.275, 3.14, 'polygon(92.8% 97.1%, 73.4% 97.8%, 64.5% 91.4%, 1.7% 16.5%, 22.9% 2.2%, 33.4% 6.4%, 47.6% 21.3%, 84.8% 65.3%, 98.3% 83.3%, 96.4% 94.7%)', 'F4'],
  [26.696, 67.205, 2.158, 2.919, 'polygon(1.8% 10.4%, 25.9% 2.4%, 35.1% 9.2%, 85.8% 67.6%, 98.2% 84.9%, 86.9% 97.6%, 73.7% 95.7%, 60.3% 84.4%, 18.0% 31.9%)', 'F5'],
  [27.667, 66.86, 2.003, 2.726, 'polygon(73.6% 97.5%, 1.9% 13.7%, 18.0% 2.8%, 27.9% 2.5%, 92.4% 78.0%, 98.1% 88.6%)', 'F6'],
  [28.564, 66.584, 1.883, 2.643, 'polygon(2.1% 11.5%, 21.2% 2.6%, 81.9% 64.0%, 97.9% 85.9%, 87.2% 97.4%, 72.0% 92.7%, 58.6% 80.2%, 14.2% 27.4%)', 'F7'],
  [29.375, 66.308, 1.809, 2.588, 'polygon(2.1% 14.4%, 22.3% 2.7%, 87.3% 71.5%, 97.9% 85.1%, 88.8% 96.8%, 77.5% 97.3%, 4.3% 17.1%)', 'F8'],
  [30.423, 65.894, 1.731, 2.512, 'polygon(83.6% 97.3%, 2.2% 15.1%, 11.7% 3.3%, 23.3% 2.7%, 37.2% 16.2%, 58.7% 35.7%, 84.5% 68.1%, 97.8% 85.2%, 90.6% 97.0%)', 'F9'],
  [31.056, 65.839, 1.669, 2.208, 'polygon(2.3% 9.4%, 20.9% 3.1%, 97.7% 87.5%, 88.4% 96.9%, 69.8% 96.9%, 4.7% 18.8%)', 'F10'],
  [31.627, 65.487, 1.693, 2.36, 'polygon(2.3% 9.6%, 19.0% 2.9%, 75.2% 56.1%, 97.7% 87.4%, 87.8% 97.1%, 75.9% 91.5%, 63.8% 80.4%, 9.2% 18.4%)', 'F11'],
  [32.259, 65.355, 1.514, 2.167, 'polygon(2.6% 9.6%, 25.6% 3.2%, 97.4% 79.6%, 94.9% 94.3%, 79.5% 96.8%, 5.1% 19.1%)', 'F12'],
  [21.883, 77.481, 3.094, 4.603, 'polygon(1.3% 20.4%, 30.9% 1.5%, 51.6% 22.2%, 77.4% 50.8%, 98.7% 77.8%, 97.4% 85.5%, 92.2% 91.8%, 83.1% 96.7%, 66.1% 98.5%, 56.8% 89.7%, 7.4% 31.0%, 1.3% 23.4%)', '`'],
  [23.591, 76.515, 2.861, 4.189, 'polygon(90.5% 67.2%, 98.6% 77.3%, 92.9% 90.9%, 84.5% 96.2%, 69.1% 98.4%, 59.3% 90.1%, 9.4% 30.8%, 2.7% 22.4%, 1.4% 14.0%, 28.0% 1.6%, 49.1% 19.4%, 70.1% 42.5%)', '1'],
  [24.988, 75.487, 2.702, 3.968, 'polygon(1.4% 18.3%, 26.6% 1.7%, 36.8% 8.5%, 91.5% 69.0%, 97.3% 76.2%, 98.6% 85.2%, 86.6% 94.4%, 76.1% 98.3%, 67.1% 96.7%, 34.2% 59.8%)', '2'],
  [26.231, 74.52, 2.624, 3.83, 'polygon(24.3% 1.8%, 34.8% 8.8%, 64.9% 39.3%, 85.5% 64.0%, 98.5% 80.9%, 96.9% 90.3%, 90.8% 96.0%, 75.4% 98.2%, 66.1% 93.2%, 16.1% 35.3%, 1.5% 17.1%, 19.7% 3.8%)', '3'],
  [27.434, 73.823, 2.352, 3.492, 'polygon(28.9% 2.0%, 88.8% 66.6%, 96.9% 76.9%, 98.3% 89.1%, 91.4% 95.5%, 74.3% 98.0%, 67.3% 92.3%, 41.1% 65.0%, 14.7% 33.0%, 1.7% 16.8%, 6.9% 6.5%, 25.6% 2.2%)', '4'],
  [28.56, 73.278, 2.275, 3.278, 'polygon(21.0% 2.1%, 42.2% 16.4%, 91.6% 71.2%, 98.3% 79.8%, 94.7% 92.8%, 85.8% 97.5%, 75.1% 97.9%, 20.3% 37.3%, 1.7% 13.5%, 8.7% 6.9%)', '5'],
  [29.53, 72.588, 2.123, 3.14, 'polygon(1.8% 14.1%, 24.5% 2.2%, 87.2% 67.3%, 98.2% 80.9%, 94.1% 94.9%, 77.0% 97.8%, 57.4% 80.7%, 9.1% 25.3%, 1.8% 16.3%)', '6'],
  [30.462, 72.112, 2.003, 2.926, 'polygon(17.2% 34.4%, 1.9% 15.1%, 20.0% 2.4%, 38.0% 16.0%, 92.2% 75.0%, 98.1% 84.7%, 91.9% 97.2%, 75.6% 97.6%, 65.5% 88.4%)', '7'],
  [31.2, 71.553, 1.925, 2.795, 'polygon(22.0% 38.5%, 2.0% 13.3%, 20.8% 2.5%, 86.1% 68.1%, 98.0% 83.7%, 89.3% 97.0%, 78.8% 97.5%, 59.3% 80.7%)', '8'],
  [31.976, 71.139, 1.809, 2.65, 'polygon(79.8% 97.4%, 12.7% 27.6%, 2.1% 14.1%, 20.0% 2.6%, 87.3% 69.8%, 97.9% 83.3%, 93.1% 96.9%)', '9'],
  [32.636, 70.718, 1.727, 2.581, 'polygon(7.0% 6.4%, 23.6% 2.7%, 35.5% 13.1%, 78.0% 58.6%, 97.8% 83.2%, 90.6% 97.3%, 79.1% 94.9%, 2.2% 15.0%)', '0'],
  [33.218, 70.242, 1.65, 2.443, 'polygon(2.4% 15.5%, 19.8% 2.8%, 34.4% 13.8%, 56.0% 33.3%, 90.8% 76.0%, 97.6% 93.5%, 82.8% 97.2%, 68.2% 86.2%, 30.1% 48.6%, 9.4% 24.0%)', '-'],
  [33.839, 69.903, 1.576, 2.367, 'polygon(94.8% 96.5%, 79.3% 97.1%, 66.7% 85.7%, 2.5% 18.4%, 13.1% 2.9%, 87.9% 72.0%, 97.5% 84.3%)', '='],
  [34.418, 69.199, 1.856, 2.54, 'polygon(60.3% 97.3%, 2.1% 29.3%, 30.8% 2.7%, 91.8% 61.1%, 97.9% 78.5%, 82.6% 93.5%)', 'Backspace'],
  [25.062, 81.96, 3.645, 5.445, 'polygon(42.5% 1.3%, 60.2% 16.3%, 85.0% 44.2%, 97.9% 60.3%, 98.9% 66.9%, 89.0% 80.1%, 79.1% 88.2%, 71.4% 93.5%, 61.3% 98.7%, 52.4% 96.2%, 1.1% 34.2%)', 'Tab'],
  [27.162, 80.587, 2.706, 4.327, 'polygon(25.1% 1.6%, 54.8% 26.8%, 82.9% 56.1%, 98.6% 74.6%, 98.4% 82.9%, 89.5% 94.7%, 82.1% 98.1%, 73.0% 98.4%, 64.1% 92.2%, 7.2% 31.3%, 1.4% 24.9%, 4.4% 16.6%)', 'q'],
  [28.405, 79.42, 2.512, 3.975, 'polygon(24.0% 1.7%, 49.3% 22.0%, 73.6% 45.8%, 98.5% 76.0%, 98.3% 86.8%, 83.8% 97.9%, 74.0% 98.3%, 66.0% 93.1%, 12.2% 35.8%, 1.5% 23.4%)', 'w'],
  [29.491, 78.378, 2.391, 3.768, 'polygon(1.6% 17.4%, 25.2% 1.8%, 41.7% 14.5%, 90.6% 65.2%, 96.9% 72.9%, 98.4% 86.3%, 91.6% 94.0%, 79.7% 98.2%, 71.3% 94.7%, 57.3% 82.1%, 19.3% 39.7%, 1.6% 19.2%)', 'e'],
  [30.54, 77.488, 2.24, 3.554, 'polygon(21.5% 1.9%, 30.3% 5.6%, 91.5% 67.2%, 98.3% 75.1%, 97.9% 87.4%, 88.9% 95.7%, 79.9% 98.1%, 65.3% 88.5%, 1.7% 22.3%)', 'r'],
  [31.394, 76.591, 2.162, 3.347, 'polygon(24.1% 2.1%, 46.3% 22.3%, 87.6% 64.9%, 98.2% 77.9%, 97.8% 90.9%, 88.5% 97.5%, 79.2% 97.9%, 65.9% 87.8%, 19.6% 38.4%, 1.8% 17.3%)', 't'],
  [32.209, 75.832, 2.085, 3.202, 'polygon(1.9% 18.1%, 23.1% 2.2%, 89.0% 67.9%, 98.1% 79.3%, 95.9% 90.7%, 86.0% 97.8%, 76.4% 95.9%, 9.3% 26.7%)', 'y'],
  [32.985, 75.21, 1.968, 2.995, 'polygon(18.5% 2.3%, 88.2% 68.2%, 98.0% 80.2%, 91.5% 94.9%, 81.3% 97.7%, 69.0% 88.7%, 9.9% 26.5%, 2.0% 17.1%)', 'u'],
  [33.684, 74.52, 1.77, 2.788, 'polygon(79.2% 97.5%, 68.0% 87.9%, 2.2% 21.0%, 16.2% 2.5%, 27.4% 7.2%, 80.5% 60.9%, 97.8% 81.4%, 95.2% 94.6%)', 'i'],
  [34.227, 73.975, 1.774, 2.712, 'polygon(85.6% 97.5%, 10.9% 23.7%, 2.2% 13.5%, 18.2% 2.5%, 84.9% 61.8%, 97.8% 78.1%, 97.4% 91.9%)', 'o'],
  [34.849, 73.464, 1.669, 2.519, 'polygon(2.3% 11.5%, 16.3% 2.7%, 28.6% 6.0%, 97.7% 82.7%, 86.7% 97.3%, 73.3% 93.7%, 5.3% 24.1%)', 'p'],
  [35.392, 72.864, 1.615, 2.567, 'polygon(89.9% 97.3%, 75.0% 92.5%, 60.1% 79.3%, 2.4% 22.8%, 15.4% 2.7%, 78.8% 60.8%, 97.6% 83.1%)', '['],
  [35.858, 72.45, 1.592, 2.415, 'polygon(2.4% 18.6%, 13.4% 2.9%, 25.6% 6.3%, 97.6% 82.6%, 93.4% 94.9%, 78.3% 97.1%, 5.1% 22.0%)', ']'],
  [36.335, 71.877, 1.619, 2.346, 'polygon(2.4% 20.0%, 25.7% 2.9%, 41.5% 7.9%, 97.6% 74.1%, 93.5% 91.2%, 73.6% 97.1%, 5.5% 25.0%)', '\\'],
  [28.494, 86.688, 3.299, 5.927, 'polygon(1.2% 47.4%, 32.4% 8.4%, 41.4% 1.2%, 55.3% 5.7%, 98.8% 48.6%, 98.7% 63.7%, 83.6% 80.4%, 69.3% 92.8%, 59.1% 98.8%, 16.7% 65.1%)', 'CapsLock'],
  [30.384, 84.865, 2.512, 4.396, 'polygon(24.0% 1.6%, 41.4% 15.5%, 81.6% 53.5%, 93.8% 67.0%, 98.5% 75.2%, 95.1% 85.1%, 90.1% 91.7%, 75.6% 98.4%, 67.5% 93.7%, 9.1% 35.6%, 1.5% 27.6%, 3.2% 19.6%)', 'a'],
  [31.355, 83.492, 2.434, 4.037, 'polygon(1.6% 21.2%, 23.0% 1.7%, 49.1% 21.9%, 84.2% 56.4%, 95.4% 69.4%, 98.4% 78.3%, 93.1% 90.9%, 86.4% 96.4%, 78.1% 98.3%, 55.7% 81.5%, 19.0% 42.1%, 3.2% 24.8%)', 's'],
  [32.325, 82.25, 2.279, 3.761, 'polygon(22.8% 1.8%, 31.5% 5.3%, 60.0% 32.5%, 91.7% 65.3%, 98.3% 74.9%, 96.3% 86.4%, 88.9% 94.3%, 80.1% 98.2%, 67.5% 91.2%, 26.9% 49.4%, 1.7% 21.1%)', 'd'],
  [33.218, 81.146, 2.123, 3.478, 'polygon(20.8% 2.0%, 35.8% 11.7%, 83.7% 57.9%, 98.2% 74.8%, 97.8% 87.5%, 86.3% 98.0%, 74.8% 96.4%, 65.1% 88.7%, 16.3% 38.9%, 1.8% 22.8%)', 'f'],
  [33.991, 80.11, 2.007, 3.271, 'polygon(89.7% 97.7%, 77.8% 97.9%, 1.9% 24.5%, 18.6% 2.1%, 36.8% 14.3%, 79.1% 56.1%, 98.1% 77.8%, 97.9% 88.8%)', 'g'],
  [34.728, 79.213, 1.852, 3.064, 'polygon(88.9% 97.5%, 78.2% 97.7%, 61.0% 82.2%, 2.1% 26.1%, 2.5% 14.2%, 15.9% 2.3%, 79.2% 57.7%, 97.9% 78.6%)', 'h'],
  [35.276, 78.316, 1.848, 2.988, 'polygon(2.1% 19.4%, 19.7% 2.3%, 89.7% 68.4%, 97.9% 82.9%, 88.9% 97.7%, 77.9% 95.8%, 64.7% 84.5%, 4.2% 24.0%)', 'j'],
  [35.936, 77.557, 1.693, 2.85, 'polygon(97.7% 79.7%, 87.8% 97.6%, 69.0% 88.4%, 2.3% 25.4%, 2.5% 12.8%, 14.7% 2.4%, 79.6% 59.6%)', 'k'],
  [36.363, 76.867, 1.693, 2.643, 'polygon(18.1% 35.5%, 2.3% 16.7%, 16.7% 2.6%, 84.2% 64.2%, 97.7% 80.7%, 92.7% 97.4%, 75.9% 92.7%)', 'l'],
  [36.902, 76.253, 1.58, 2.498, 'polygon(92.1% 97.2%, 71.7% 89.5%, 2.5% 23.5%, 13.3% 2.8%, 28.5% 10.5%, 47.7% 26.5%, 71.0% 50.6%, 97.5% 82.6%)', ';'],
  [37.255, 75.631, 1.576, 2.353, 'polygon(17.0% 33.7%, 2.5% 15.5%, 15.5% 2.9%, 85.5% 66.3%, 97.5% 81.5%, 92.1% 97.1%, 74.1% 92.1%)', "'"],
  [37.675, 74.3, 1.902, 3.03, 'polygon(2.0% 41.5%, 36.5% 2.3%, 47.3% 8.9%, 89.8% 48.5%, 98.0% 58.5%, 95.7% 70.6%, 80.4% 87.9%, 64.9% 97.7%)', 'Enter'],
  [31.525, 90.615, 3.604, 7.314, 'polygon(1.1% 59.2%, 6.4% 46.2%, 32.6% 14.6%, 44.3% 2.9%, 53.5% 0.9%, 68.6% 11.4%, 87.6% 27.5%, 98.9% 39.0%, 96.8% 49.2%, 92.4% 57.5%, 83.0% 69.0%, 60.4% 92.5%, 52.4% 99.1%, 35.2% 91.3%)', 'Shift'],
  [33.568, 88.737, 2.391, 4.182, 'polygon(1.6% 23.9%, 20.1% 1.7%, 43.3% 12.9%, 97.1% 66.8%, 98.4% 77.4%, 94.8% 87.8%, 86.2% 96.5%, 77.6% 98.3%, 25.8% 49.2%)', 'z'],
  [34.46, 87.005, 2.236, 3.975, 'polygon(26.9% 1.7%, 69.6% 39.9%, 96.7% 69.1%, 98.3% 81.8%, 92.5% 92.7%, 85.2% 98.3%, 76.2% 96.7%, 65.3% 88.2%, 30.9% 55.9%, 1.7% 25.3%, 19.8% 1.9%)', 'x'],
  [35.198, 85.493, 2.085, 3.692, 'polygon(21.2% 1.9%, 30.9% 7.3%, 90.7% 62.8%, 98.1% 72.7%, 97.8% 84.3%, 85.8% 98.1%, 72.3% 94.6%, 7.3% 33.1%, 1.9% 25.2%, 19.4% 3.7%)', 'c'],
  [35.936, 84.32, 1.968, 3.333, 'polygon(98.0% 76.2%, 97.6% 89.2%, 89.3% 97.9%, 75.0% 96.3%, 62.5% 86.3%, 9.7% 34.4%, 2.0% 25.9%, 16.6% 2.1%, 78.5% 51.6%, 96.1% 71.8%)', 'v'],
  [36.518, 83.147, 1.929, 3.202, 'polygon(2.0% 20.3%, 18.9% 2.2%, 82.1% 56.7%, 98.0% 75.0%, 97.6% 86.4%, 84.9% 97.8%, 8.0% 29.1%)', 'b'],
  [37.1, 82.257, 1.813, 2.857, 'polygon(2.1% 17.6%, 13.5% 2.4%, 89.5% 63.8%, 97.9% 76.6%, 95.3% 89.4%, 81.6% 97.6%, 61.0% 81.2%, 4.3% 22.7%)', 'n'],
  [37.721, 81.146, 1.615, 2.864, 'polygon(97.6% 76.9%, 97.4% 89.4%, 82.0% 97.6%, 2.4% 27.7%, 13.0% 2.4%, 88.5% 64.1%)', 'm'],
  [38.109, 80.248, 1.619, 2.712, 'polygon(97.6% 78.4%, 89.4% 97.5%, 66.9% 85.5%, 2.4% 26.7%, 15.3% 2.5%, 90.4% 67.7%)', ','],
  [38.536, 79.42, 1.576, 2.65, 'polygon(97.5% 77.9%, 97.3% 91.4%, 84.2% 97.4%, 14.5% 35.4%, 2.5% 21.9%, 15.8% 2.6%, 80.8% 58.3%)', '.'],
  [38.886, 78.737, 1.533, 2.436, 'polygon(2.5% 18.1%, 13.4% 2.8%, 29.1% 7.9%, 85.3% 64.3%, 95.2% 75.9%, 97.5% 90.9%, 84.1% 97.2%, 73.7% 89.0%, 7.3% 26.9%)', '/'],
  [39.266, 76.998, 1.941, 3.299, 'polygon(10.0% 53.1%, 2.0% 44.1%, 35.6% 2.1%, 52.4% 5.9%, 89.8% 37.0%, 98.0% 46.2%, 89.6% 66.9%, 80.8% 80.5%, 74.0% 89.3%, 63.2% 97.9%)', 'ShiftRight'],
  [34.581, 97.136, 2.702, 2.926, 'polygon(43.7% 2.4%, 98.6% 94.6%, 1.4% 97.6%, 34.5% 4.7%)', 'Control'],
  [35.897, 94.734, 2.434, 4.741, 'polygon(19.9% 1.5%, 73.7% 43.8%, 93.8% 63.3%, 98.4% 71.0%, 96.5% 81.8%, 93.0% 89.4%, 84.5% 98.4%, 76.2% 98.5%, 3.2% 32.9%, 1.6% 25.5%, 16.6% 4.5%)', 'Meta'],
  [36.627, 91.836, 2.597, 5.293, 'polygon(1.5% 37.8%, 29.6% 1.3%, 92.7% 47.2%, 97.2% 52.7%, 98.5% 61.0%, 95.2% 72.0%, 90.4% 81.4%, 84.0% 90.7%, 74.6% 98.7%, 27.2% 63.9%, 3.0% 41.9%)', 'Alt'],
  [37.733, 83.851, 3.843, 10.007, 'polygon(40.4% 99.3%, 17.2% 84.8%, 1.0% 73.8%, 23.2% 44.8%, 36.4% 29.7%, 60.6% 2.8%, 70.7% 0.7%, 91.9% 13.1%, 99.0% 19.3%, 61.6% 74.5%, 51.5% 89.0%, 45.5% 97.2%)', ' ']
];

const TERMINAL_SECTIONS = {
  experience: [
    'DevOps Engineer · Esfand 1404 - now',
    'Novin Hi-Tech (Keshavarzi Bank)',
    '- CI/CD for 60+ apps, Azure DevOps',
    '- reusable YAML templates',
    '- build, UAT, pilot, production',
    '- automated backup and rollback',
    '- app catalog and inventory system'
  ],
  skills: [
    'ci/cd      Azure DevOps, GitLab CI',
    'containers Docker, Kubernetes',
    'scripting  Bash, PowerShell, Python',
    'automation Ansible',
    'monitoring Prometheus, Grafana,',
    '           Zabbix',
    'artifacts  Nexus, Harbor',
    'web        IIS, NGINX, BIND 9'
  ],
  projects: [
    '01 Self-hosted CI/CD and monitoring',
    '   GitLab, Harbor, Prometheus',
    '02 Kubernetes cluster, kubeadm',
    '   1 control plane + 2 workers',
    '03 Networking and edge',
    '   VPN, NGINX, BIND 9, Cloudflare'
  ],
  education: [
    'B.Sc. Computer Engineering',
    'Razi University, 1399 - 1403',
    'certs: DevOps, Docker/K8s, LPIC-1,',
    '       CCNA, Security+, Network+'
  ],
  contact: [
    'alireza10akbari@gmail.com',
    'linkedin.com/in/alirezaakb',
    'github.com/alirezaakb'
  ]
};

const TICK_MS = 120;
const SNAKE_COLS = 32;
const SNAKE_ROWS = 16;


/* ================================================================== 2. Helpers */

const $ = (id) => document.getElementById(id);
const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
const fixed = (v, digits) => v.toFixed(digits);

// Repeatable pseudo-random number in [0, 1) for any input: the same q always gives the same value.
function noise(q) {
  const v = Math.sin(q * 127.1 + 311.7) * 43758.5453;
  return v - Math.floor(v);
}

// Seeded generator (mulberry32) for layouts that must look the same on every visit.
function seeded(seed) {
  return () => {
    seed = (seed + 0x6D2B79F5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Rotates a string by n characters (negative n rotates the other way).
function rotate(text, n) {
  let i = n % text.length;
  if (i < 0) i += text.length;
  return text.slice(i) + text.slice(0, i);
}

function element(tag, className, style) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (style) Object.assign(el.style, style);
  return el;
}


/* ================================================================== 3. Picture */

// The binary on the big screen is real: 8-bit ASCII of this line.
const BINARY = [...'ALIREZA AKBARI - DEVOPS ENGINEER - TEHRAN - ']
  .map((c) => c.charCodeAt(0).toString(2).padStart(8, '0'))
  .join('');
const SCREEN_ROWS = Array.from({ length: 13 }, (_, i) => rotate(BINARY, i * 40));

const SPARK_ZONES = [
  { x: [17, 34], y: [22, 62] },   // beside the left tower
  { x: [69, 88], y: [20, 74] },   // beside the right tower
  { x: [36, 67], y: [57, 67] }    // over the city
];
const SPARKS = Array.from({ length: 24 }, (_, i) => {
  const zone = SPARK_ZONES[i % 3];
  const cycle = 52 + Math.floor(noise(i * 3.3) * 44);
  return {
    left: zone.x[0] + noise(i * 1.9) * (zone.x[1] - zone.x[0]),
    top: zone.y[0] + noise(i * 2.7) * (zone.y[1] - zone.y[0]),
    size: 2 + Math.floor(noise(i * 4.4) * 3),
    colour: ['#F7B34A', '#F28A3A', '#FFD98A', '#4CC7E9', '#E0457B'][i % 5],
    cycle,
    offset: Math.floor(noise(i * 9.1) * cycle),
    rise: 60 + noise(i * 5.7) * 70
  };
});

// Point along the painted cable, u from 0 to 1, as a CSS translate in pixels (k = drawn size / 1280).
function alongCable(u, k) {
  const last = CABLE.length - 1;
  const f = clamp(u, 0, 1) * last;
  const i = Math.min(last - 1, Math.floor(f));
  const m = f - i;
  const x = (CABLE[i][0] + (CABLE[i + 1][0] - CABLE[i][0]) * m) * k;
  const y = (CABLE[i][1] + (CABLE[i + 1][1] - CABLE[i][1]) * m) * k;
  return `translate(${fixed(x, 1)}px, ${fixed(y, 1)}px)`;
}

/**
 * Everything that moves in the picture at tick t.
 *   pointer  { x, y, at } in picture pixels, or null
 *   k        drawn width of the picture / 1280
 *   s        what the visitor has done: { bootAt, offAt, hold, happyUntil, winkLeftUntil, winkRightUntil }
 */
function pictureAt(t, pointer, k, s) {
  const follow = pointer !== null && t - pointer.at < 30;

  // Eyes follow the pointer, otherwise look around; they blink, sometimes twice.
  const look = Math.floor(noise(Math.floor(t / 22)) * 5);
  const gazeX = follow ? clamp((pointer.x - 650) / 380, -1, 1) : [0, -0.85, 0.85, 0, 0.5][look];
  const gazeY = follow ? clamp((pointer.y - 199) / 300, -1, 1) : [0, 0.15, 0.15, -0.6, 0.7][look];
  const beatInBlink = t % 38;
  const blinkTwice = Math.floor(t / 38) % 3 === 2;
  const blink = beatInBlink <= 1 || (blinkTwice && (beatInBlink === 4 || beatInBlink === 5));

  // The picture drifts and breathes and leans away from the pointer; it holds still over the keyboard.
  const onKeyboard = s.hold || (follow && pointer.x > 80 && pointer.x < 600 && pointer.y > 420);
  const dx = onKeyboard ? 0 : follow ? clamp((pointer.x - 640) / 640, -1, 1) : Math.sin(t / 55);
  const dy = onKeyboard ? 0 : follow ? clamp((pointer.y - 360) / 360, -1, 1) : Math.cos(t / 70);
  const zoom = onKeyboard ? 1.035 : 1.035 + 0.012 * Math.sin(t / 48);

  // Power: from bootAt the tube opens from a line, the eyes open, then the neon name stutters on.
  // While off (offAt set) the picture collapses to a line, then goes dark.
  const boot = t - s.bootAt;
  const off = s.offAt !== null;
  const offFor = off ? t - s.offAt : 0;
  const tube = clamp((boot - 3) / 5, 0, 1);
  const nameLit = !off && (boot > 17 || boot === 13 || boot === 15);
  const happy = s.happyUntil > t;

  const eye = (winkUntil) => {
    if (happy) return 'translate(0%, -6%) scaleY(1)';
    const awake = boot >= 18;
    const closed = boot < 11 || boot === 14 || blink || winkUntil > t;
    return `translate(${fixed((awake ? gazeX : 0) * 42, 1)}%, ${fixed((awake ? gazeY : 0) * 14, 1)}%) scaleY(${closed ? 0.08 : 1})`;
  };

  // Screen: rows of bits run both ways, and now and then the picture tears.
  const tear = t % 83;
  const glitch = tear <= 1;
  const sweep = (t % 34) / 34;
  const beat = Math.sin(t / 9);

  // Monitors in the towers come on and go off slowly, each on its own clock, and shimmer while lit.
  const litPerTower = [0, 0];
  const towerScreens = TOWER_SCREENS.map((m) => {
    const clock = m[6];
    const on = noise(Math.floor((t + clock * 23) / (40 + (clock * 17) % 37)) * 5.3 + clock * 71.7) > 0.42;
    if (on) litPerTower[m[7]] += 1;
    const shimmer = noise(Math.floor(t / 2) * 3.7 + clock * 9.9);
    return { opacity: on ? 1 : 0, glass: fixed(shimmer > 0.94 ? 0.4 : 0.76 + 0.24 * shimmer, 2) };
  });

  const sweepStep = t % 70;     // light band across the keyboard
  const pulseStep = t % 64;     // data pulse along the cable

  return {
    picture: `translate(${fixed(-dx * 9 * k, 2)}px, ${fixed(-dy * 5 * k, 2)}px) scale(${fixed(zoom, 4)})`,
    eyeLeft: eye(s.winkLeftUntil),
    eyeRight: eye(s.winkRightUntil),
    eyeClip: happy ? 'polygon(0% 58%, 50% 12%, 100% 58%, 100% 90%, 50% 46%, 0% 90%)' : 'none',
    bits: SCREEN_ROWS.map((row, i) => rotate(row, Math.floor(t / (1 + (i * 5) % 4)) * (i % 2 ? 1 : -1))).join('\n'),
    bitsShift: glitch ? `translateX(${tear === 0 ? 6 : -4}px)` : 'translateX(0px)',
    bitsOpacity: boot < 4 ? '0' : glitch ? '0.55' : fixed(0.86 + 0.14 * noise(t * 2.9), 2),
    scanline: `translateY(${fixed(-20 + sweep * 135, 1)}%)`,
    scanlineOpacity: sweep > 0.04 && sweep < 0.96 ? 1 : 0,
    halo: off ? '0 0 0px rgba(0, 0, 0, 0)' : `0 0 ${Math.round((40 + 16 * beat) * k)}px rgba(76, 199, 233, ${fixed(0.26 + 0.12 * beat, 2)})`,
    ticker: rotate(BINARY + BINARY, Math.floor(t / 2)),
    sun: fixed(0.34 + 0.28 * Math.sin(t / 8), 2),
    towerLeft: fixed(0.04 + 0.05 * litPerTower[0], 2),
    towerRight: fixed(0.04 + 0.045 * litPerTower[1], 2),
    towerScreens,
    keyboardSweep: `translateX(${fixed(-150 + clamp(sweepStep / 26, 0, 1) * 560, 0)}%) skewX(-28deg)`,
    keyboardSweepOpacity: sweepStep > 0 && sweepStep < 26 ? 1 : 0,
    cableHead: alongCable(pulseStep / 34, k),
    cableHeadOpacity: !off && pulseStep > 0 && pulseStep < 34 ? 1 : 0,
    cableTrail: alongCable(pulseStep / 34 - 0.07, k),
    cableTrailOpacity: !off && pulseStep > 2 && pulseStep < 36 ? 0.5 : 0,
    shutter: off ? '50.5%' : fixed(49.4 * (1 - tube), 1) + '%',
    bootLine: off ? (offFor < 2 ? 'scaleX(1)' : offFor < 3 ? 'scaleX(0.03)' : 'scaleX(0)') : (boot > 1 ? 'scaleX(1)' : 'scaleX(0)'),
    bootLineOpacity: off ? (offFor < 4 ? 1 : 0) : (boot < 6 ? 1 : 0),
    name: nameLit ? 1 : 0.14,
    // lit windows in the painted city, in eight groups
    windowGroups: Array.from({ length: 8 }, (_, i) => noise(Math.floor((t + i * 11) / (14 + i * 3)) * 3.1 + i * 17) > 0.5 ? 0.9 : 0),
    // stars and windows of the drawn city further down the page, in eight slower groups
    twinkle: Array.from({ length: 8 }, (_, i) => noise(Math.floor((t + i * 13) / (16 + i * 5)) * 2.3 + i * 29) > 0.4 ? 1 : 0.06),
    sparks: SPARKS.map((sp, i) => {
      const p = ((t + sp.offset) % sp.cycle) / sp.cycle;
      const sway = Math.sin(p * 6.283 + i) * 9 * k;
      return {
        opacity: fixed(Math.sin(3.1416 * p) * 0.95, 2),
        transform: `translate(${fixed(sway, 1)}px, ${fixed(-p * sp.rise * k, 1)}px)`
      };
    })
  };
}


/* ================================================================== 4. Cable */

/**
 * The painted cable, continued: it leaves the picture where the painting fades out, runs under the name,
 * then down the page margin to a port at Contact.
 *   g  { picture: {l, t, w, h} as drawn, underName: y of the run under the name (0 on phones),
 *        x: the margin, portY: the Contact port, nodes: [section tops] }
 *   progress  0..1, how far the data has run
 */
function cablePath(g, progress) {
  const traced = CABLE_TAIL.map((q) => [g.picture.l + q[0] / 1280 * g.picture.w, g.picture.t + q[1] / 720 * g.picture.h]);
  const points = [];

  // Catmull–Rom through the traced points of the painted cable.
  for (let i = 0; i < traced.length - 1; i++) {
    const p0 = traced[Math.max(0, i - 1)];
    const p1 = traced[i];
    const p2 = traced[i + 1];
    const p3 = traced[Math.min(traced.length - 1, i + 2)];
    for (let j = 0; j < 6; j++) {
      const u = j / 6;
      const curve = (a0, a1, a2, a3) =>
        0.5 * (2 * a1 + (a2 - a0) * u + (2 * a0 - 5 * a1 + 4 * a2 - a3) * u * u + (3 * a1 - a0 - 3 * a2 + a3) * u * u * u);
      points.push([curve(p0[0], p1[0], p2[0], p3[0]), curve(p0[1], p1[1], p2[1], p3[1])]);
    }
  }

  const end = traced[traced.length - 1];
  const before = traced[traced.length - 2];
  const length = Math.hypot(end[0] - before[0], end[1] - before[1]) || 1;
  const dir = [(end[0] - before[0]) / length, (end[1] - before[1]) / length];
  const bezier = (a, c1, c2, b) => {
    for (let j = 0; j < 10; j++) {
      const u = j / 10;
      const v = 1 - u;
      points.push([
        v * v * v * a[0] + 3 * v * v * u * c1[0] + 3 * v * u * u * c2[0] + u * u * u * b[0],
        v * v * v * a[1] + 3 * v * v * u * c1[1] + 3 * v * u * u * c2[1] + u * u * u * b[1]
      ]);
    }
  };

  if (g.underName) {
    // out of the picture, along under the name, then a rounded turn down the margin
    const runStart = [end[0] + 50, g.underName];
    const runEnd = [g.x - 40, g.underName];
    bezier(end, [end[0] + dir[0] * 22, end[1] + dir[1] * 22], [runStart[0] - 26, g.underName], runStart);
    points.push(runEnd);
    bezier(runEnd, [g.x - 18, g.underName], [g.x, g.underName + 22], [g.x, g.underName + 40]);
  } else {
    bezier(end, [end[0] + dir[0] * 30, end[1] + dir[1] * 30], [g.x, end[1] + 40], [g.x, end[1] + 70]);
  }
  points.push([g.x, g.portY]);

  // where along the path the data pulse is
  const distance = [0];
  for (let i = 1; i < points.length; i++) {
    distance.push(distance[i - 1] + Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]));
  }
  const total = distance[distance.length - 1];
  const at = clamp(progress, 0, 1) * total;
  let j = 1;
  while (j < distance.length - 1 && at > distance[j]) j += 1;
  const m = (at - distance[j - 1]) / Math.max(1, distance[j] - distance[j - 1]);
  const pulseY = points[j - 1][1] + (points[j][1] - points[j - 1][1]) * m;

  return {
    d: 'M ' + points.map((q) => fixed(q[0], 1) + ' ' + fixed(q[1], 1)).join(' L '),
    dash: fixed(at, 1) + ' ' + fixed(total + 20, 1),
    pulseX: fixed(points[j - 1][0] + (points[j][0] - points[j - 1][0]) * m, 1),
    pulseY: fixed(pulseY, 1),
    nodesLit: g.nodes.map((y) => pulseY + 2 > y),
    arrived: progress >= 1
  };
}


/* ================================================================== 5. Snake */

// The snake is a line of 1s that eats 0s. The field wraps at the edges; running into yourself ends the game.
const snakeGame = {
  create(cols, rows, seed) {
    const y = Math.floor(rows / 2);
    return {
      cols, rows,
      body: [[6, y], [5, y], [4, y], [3, y]],
      dir: [1, 0],
      queue: [],                                 // turns waiting for the next steps
      food: [Math.floor(cols * 0.72), y],
      score: 0,
      over: false,
      random: seed % 233280
    };
  },

  turn(g, dir) {
    const last = g.queue.length ? g.queue[g.queue.length - 1] : g.dir;
    const reverse = dir[0] === -last[0] && dir[1] === -last[1];
    const same = dir[0] === last[0] && dir[1] === last[1];
    if (!reverse && !same && g.queue.length < 2) g.queue.push(dir);
  },

  step(g) {
    if (g.over) return;
    if (g.queue.length) g.dir = g.queue.shift();
    const head = g.body[0];
    const x = (head[0] + g.dir[0] + g.cols) % g.cols;
    const y = (head[1] + g.dir[1] + g.rows) % g.rows;
    const at = (p) => p[0] === x && p[1] === y;
    const eats = at(g.food);
    const body = eats ? g.body : g.body.slice(0, -1);
    if (body.some(at)) {
      g.over = true;
      return;
    }
    g.body = [[x, y], ...body];
    if (!eats) return;
    g.score += 1;
    for (let tries = 0; tries < 400; tries++) {
      g.random = (g.random * 9301 + 49297) % 233280;
      const cell = g.random % (g.cols * g.rows);
      const food = [cell % g.cols, Math.floor(cell / g.cols)];
      if (!g.body.some((p) => p[0] === food[0] && p[1] === food[1])) {
        g.food = food;
        break;
      }
    }
  },

  // One list of runs per row: [{ kind: 'empty' | 'body' | 'head' | 'food', text }]
  rows(g) {
    const grid = Array.from({ length: g.rows }, () => Array(g.cols).fill('empty'));
    grid[g.food[1]][g.food[0]] = 'food';
    g.body.forEach((p, i) => { grid[p[1]][p[0]] = i === 0 ? 'head' : 'body'; });
    const glyph = { empty: '·', body: '1', head: '1', food: '0' };
    return grid.map((row) => {
      const runs = [];
      for (const kind of row) {
        const last = runs[runs.length - 1];
        if (last && last.kind === kind) last.text += glyph[kind];
        else runs.push({ kind, text: glyph[kind] });
      }
      return runs;
    });
  }
};


/* ================================================================== 6. Terminal */

// Returns { out: [[kind, text], ...], act } — kinds: out, dim, err; act: '' | 'clear' | 'exit' | 'game' | 'go:<id>'
function runCommand(raw) {
  const c = String(raw).trim().toLowerCase().replace(/\s+/g, ' ');
  const say = (...lines) => ({ out: lines.map((text) => ['out', text]), act: '' });
  const is = (...names) => names.includes(c);

  if (c === '') return { out: [], act: '' };
  if (is('help', '?')) {
    return say(
      'help      this list',
      'whoami    who is this',
      'ls        sections of this page',
      'cd NAME   go to a section (cd projects)',
      'deploy    run the release pipeline',
      'play      snake, on this monitor',
      'clear     clear the screen',
      'exit      close the terminal'
    );
  }
  if (is('whoami')) return say('Alireza Akbari', 'DevOps Engineer · Tehran, Iran', 'Novin Hi-Tech (Keshavarzi Bank)');
  if (is('ls', 'ls -la', 'dir')) return say('experience/  skills/  projects/', 'education/   contact/  resume.pdf');
  if (is('clear', 'cls')) return { out: [], act: 'clear' };
  if (is('exit', 'quit', 'q')) return { out: [], act: 'exit' };
  if (is('play', 'snake', 'play snake', 'game')) return { ...say('loading snake... arrows / WASD to steer, esc to quit'), act: 'game' };
  if (is('deploy', 'pipeline')) {
    return say(
      'backup ........ ok',
      'build ......... ok (docker)',
      'UAT ........... ok',
      'pilot ......... ok',
      'production .... live',
      'rollback ...... ready if needed'
    );
  }
  if (is('pwd')) return say('/home/alireza/resume');
  if (c.startsWith('sudo')) return { out: [['err', 'Permission denied. Nice try.']], act: '' };
  if (c.includes('resume') || c === 'pdf') return say('Use the Download PDF button up top.');
  if (is('cd', 'cd ..', 'cd ~', 'cd /', 'top')) return { out: [], act: 'go:top' };

  const isCd = c.startsWith('cd ');
  const name = (isCd ? c.slice(3) : c.startsWith('cat ') ? c.slice(4) : c).replace('/', '');
  if (TERMINAL_SECTIONS[name]) return { ...say(...TERMINAL_SECTIONS[name]), act: isCd ? 'go:' + name : '' };
  return { out: [['err', `command not found: ${c.split(' ')[0]}. Type help.`]], act: '' };
}

// The painted key for a keyboard event, by physical key (event.code), so any keyboard layout works.
const CODE_TO_KEY = {
  Space: ' ', Enter: 'Enter', NumpadEnter: 'Enter', Backspace: 'Backspace', Tab: 'Tab', CapsLock: 'CapsLock',
  ShiftLeft: 'Shift', ShiftRight: 'ShiftRight', ControlLeft: 'Control', ControlRight: 'Control',
  AltLeft: 'Alt', AltRight: 'Alt', MetaLeft: 'Meta', MetaRight: 'Meta', Escape: 'Escape',
  Minus: '-', Equal: '=', BracketLeft: '[', BracketRight: ']', Semicolon: ';', Quote: "'",
  Comma: ',', Period: '.', Slash: '/', Backquote: '`', Backslash: '\\'
};
function keyIndex(code = '', key = '') {
  let name = '';
  if (code.startsWith('Key')) name = code.slice(3).toLowerCase();
  else if (code.startsWith('Digit')) name = code.slice(5);
  else name = CODE_TO_KEY[code] || (/^F\d+$/.test(code) ? code : '');
  if (name === '') name = key.length === 1 ? key.toLowerCase() : key;
  return KEYS.findIndex((k) => k[5] === name);
}


/* ================================================================== 7. Page */

document.addEventListener('DOMContentLoaded', () => {
  const root = document.documentElement;
  const stage = $('stage');
  const picture = $('picture');
  const screen = $('screen');
  const bits = $('bits');
  const eyes = [...screen.querySelectorAll('.eye')];
  const logoEyes = [...document.querySelectorAll('.logo i')];     // the header logo's eyes follow the big ones
  const nameArt = [...document.querySelectorAll('.name-art')];
  const wallpaper = $('wallpaper');

  let t = 1;                    // the tick; everything that moves is a function of it
  let pointer = null;           // last pointer position, in picture pixels
  let heroVisible = true;
  let wallpaperVisible = false;
  let pictureWidth = picture.clientWidth;
  const power = { bootAt: 0, offAt: null, hold: false, happyUntil: 0, winkLeftUntil: 0, winkRightUntil: 0 };

  /* ---------- decoration: stars behind the sections and the drawn city above the footer ---------- */

  const twinkle = (group) => `var(--twinkle-${group}, 1)`;

  document.querySelectorAll('.stars').forEach((box, n) => {
    const random = seeded(101 + n * 7);
    const pick = (list) => list[Math.floor(random() * list.length)];
    for (let i = 0; i < 16; i++) {
      const size = pick([2, 2, 3]) + 'px';
      const colour = pick(['#F7B34A', '#F7B34A', '#F28A3A', '#4CC7E9', '#E6E3EE']);
      box.append(element('span', 'star', {
        top: fixed(4 + random() * 92, 1) + '%',
        left: fixed(1 + random() * 98, 1) + '%',
        width: size,
        height: size,
        background: colour,
        boxShadow: '0 0 6px ' + colour,
        opacity: twinkle(Math.floor(random() * 8))
      }));
    }
  });

  (function drawCity(box, width, height) {
    const random = seeded(11);
    const pick = (list) => list[Math.floor(random() * list.length)];
    const colours = ['#3E86B8', '#3E86B8', '#2F6690', '#5FA8D8', '#4CC7E9', '#F7B34A'];
    for (let x = -8; x < width;) {
      const w = pick([22, 26, 30, 34, 38, 46, 54]);
      const h = Math.floor(height * 0.2 + random() * height * 0.54);
      const building = element('span', 'building', { left: x + 'px', width: w + 'px', height: h + 'px' });
      if (w >= 30 && random() < 0.5) {
        const roofW = pick([8, 12, 16]);
        building.append(element('span', 'roof', {
          left: pick([4, 8, w - roofW - 4]) + 'px', width: roofW + 'px', height: pick([8, 12, 18]) + 'px'
        }));
      }
      // windows, drawn as box-shadows of one 4 px square: one set stays lit, two switch with the twinkle groups
      const sets = [[], [], []];
      const cols = Math.max(1, Math.floor((w - 10) / 8));
      const rows = Math.max(1, Math.floor((h - 14) / 10));
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          if (random() < 0.42) sets[pick([0, 1, 1, 2, 2])].push(`${c * 8}px ${r * 10}px 0 ${pick(colours)}`);
        }
      }
      sets.forEach((shadows, n) => {
        if (!shadows.length) return;
        building.append(element('span', 'windows', {
          boxShadow: shadows.join(', '),
          opacity: n ? twinkle(Math.floor(random() * 8)) : ''
        }));
      });
      box.append(building);
      x += w + pick([0, 0, 0, 6, 10]);
    }
  })($('city'), 2800, 220);

  /* ---------- the living picture ---------- */

  const at = (q) => ({ left: q[0] + '%', top: q[1] + '%', width: q[2] + '%', height: q[3] + '%' });

  const cityWindows = CITY_WINDOWS.map((q, i) => {
    const colour = i % 5 === 0 ? '#FFC56B' : '#8FE4FF';
    return $('cityWindows').appendChild(element('span', 'city-window', { ...at(q), background: colour, boxShadow: '0 0 6px ' + colour }));
  });

  const sparks = SPARKS.map((sp) => $('sparks').appendChild(element('span', 'spark', {
    left: fixed(sp.left, 2) + '%', top: fixed(sp.top, 2) + '%', width: sp.size + 'px', height: sp.size + 'px',
    background: sp.colour, boxShadow: '0 0 6px ' + sp.colour
  })));

  // tower screens: one set in the hero, one in the wallpaper
  const scanlines = 'repeating-linear-gradient(to bottom, rgba(0, 0, 0, 0) 0px, rgba(0, 0, 0, 0) 2px, rgba(0, 0, 0, 0.38) 2px, rgba(0, 0, 0, 0.38) 3px), ';
  const tints = [
    'radial-gradient(closest-side, rgba(70, 205, 235, 0.72) 0%, rgba(30, 140, 175, 0.42) 100%)',    // cyan
    'radial-gradient(closest-side, rgba(255, 190, 105, 0.7) 0%, rgba(215, 120, 50, 0.4) 100%)',     // amber
    'radial-gradient(closest-side, rgba(235, 110, 190, 0.7) 0%, rgba(150, 50, 130, 0.4) 100%)'      // magenta
  ];
  const makeScreens = (host) => TOWER_SCREENS.map((q) => {
    const screenEl = host.appendChild(element('span', 'tower-screen', at(q)));
    const glass = screenEl.appendChild(element('i', '', { clipPath: q[4], background: scanlines + tints[q[5]] }));
    return { screen: screenEl, glass };
  });
  const heroScreens = makeScreens($('towerScreens'));
  const wallpaperScreens = makeScreens($('wallpaperScreens'));

  function onResize() {
    pictureWidth = picture.clientWidth;
    const blur = `blur(${fixed(3 * pictureWidth / 1280, 1)}px)`;
    heroScreens.concat(wallpaperScreens).forEach((s) => { s.screen.style.filter = blur; });
  }
  onResize();
  if ('ResizeObserver' in window) new ResizeObserver(onResize).observe(picture);
  if ('IntersectionObserver' in window) new IntersectionObserver(([entry]) => { heroVisible = entry.isIntersecting; }).observe(stage);

  const parts = {
    sun: $('sunGlow'), towerLeft: $('towerGlowLeft'), towerRight: $('towerGlowRight'), sweep: $('keyboardSweep'),
    cableHead: $('cableDotHead'), cableTrail: $('cableDotTrail'), scanline: $('scanline'),
    shutters: [$('shutterTop'), $('shutterBottom')], bootLine: $('bootLine'), ticker: $('ticker')
  };

  function draw() {
    if (heroVisible) updateCable();     // reads layout first, before this tick writes anything
    const v = pictureAt(t, pointer, pictureWidth / 1280, power);

    const showScreens = (set, i) => {
      set[i].screen.style.opacity = v.towerScreens[i].opacity;
      set[i].glass.style.opacity = v.towerScreens[i].glass;
    };
    TOWER_SCREENS.forEach((_, i) => {
      if (heroVisible) showScreens(heroScreens, i);
      if (wallpaperVisible) showScreens(wallpaperScreens, i);
    });
    v.twinkle.forEach((o, i) => root.style.setProperty('--twinkle-' + i, o));
    parts.ticker.textContent = v.ticker;
    nameArt.forEach((el) => { el.style.opacity = v.name; });
    if (!heroVisible) return;

    picture.style.transform = v.picture;
    bits.textContent = v.bits;
    bits.style.opacity = v.bitsOpacity;
    bits.style.transform = v.bitsShift;
    parts.scanline.style.opacity = v.scanlineOpacity;
    parts.scanline.style.transform = v.scanline;
    screen.style.boxShadow = v.halo;
    parts.shutters.forEach((el) => { el.style.height = v.shutter; });
    parts.bootLine.style.opacity = v.bootLineOpacity;
    parts.bootLine.style.transform = v.bootLine;
    logoEyes.concat(eyes).forEach((el, i) => {
      el.style.transform = i % 2 ? v.eyeRight : v.eyeLeft;
      el.style.clipPath = v.eyeClip;
    });
    parts.sun.style.opacity = v.sun;
    parts.towerLeft.style.opacity = v.towerLeft;
    parts.towerRight.style.opacity = v.towerRight;
    parts.sweep.style.opacity = v.keyboardSweepOpacity;
    parts.sweep.style.transform = v.keyboardSweep;
    parts.cableHead.style.opacity = v.cableHeadOpacity;
    parts.cableHead.style.transform = v.cableHead;
    parts.cableTrail.style.opacity = v.cableTrailOpacity;
    parts.cableTrail.style.transform = v.cableTrail;
    cityWindows.forEach((el, i) => { el.style.opacity = v.windowGroups[i % 8]; });
    sparks.forEach((el, i) => {
      el.style.opacity = v.sparks[i].opacity;
      el.style.transform = v.sparks[i].transform;
    });
  }

  window.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch') return;
    const r = stage.getBoundingClientRect();
    const drawnWidth = r.height * 1280 / 720;
    pointer = {
      x: (e.clientX - (r.left + (r.width - drawnWidth) / 2)) * 1280 / drawnWidth,
      y: (e.clientY - r.top) * 1280 / drawnWidth,
      at: t
    };
  }, { passive: true });

  /* ---------- the cable down the page, and the wallpaper ---------- */

  const cable = $('cable');
  const cableSvg = $('cableSvg');
  const cablePaths = cableSvg.querySelectorAll('path');
  const cableLit = $('cableLit');
  const cablePulse = $('cablePulse');
  const cablePort = $('cablePort');
  const wallpaperPicture = $('wallpaperPicture');
  let geometry = null;
  let cableNodes = [];

  function pageRect(el) {
    const r = el.getBoundingClientRect();
    return { l: r.left + scrollX, t: r.top + scrollY, r: r.right + scrollX, b: r.bottom + scrollY, w: r.width, h: r.height };
  }

  function measure() {
    const experience = $('experience');
    const contact = $('contact');
    const width = root.clientWidth;
    const contentRight = pageRect(experience).r - parseFloat(getComputedStyle(experience).paddingRight);
    const pic = pageRect(picture);
    geometry = {
      picture: pic,
      startY: pic.t + pic.h * 0.85,
      x: Math.round((width + contentRight) / 2) + 0.5,
      underName: width > 860 ? pageRect($('name')).b + 14 : 0,
      portY: pageRect(contact).t + parseFloat(getComputedStyle(contact).paddingTop) + 6,
      nodes: ['experience', 'skills', 'projects', 'education'].map((id) => pageRect($(id)).t)
    };
    cableSvg.setAttribute('width', width);
    cableSvg.setAttribute('height', root.scrollHeight);

    cableNodes.forEach(([tick, node]) => { tick.remove(); node.remove(); });
    cableNodes = geometry.nodes.map((y) => [
      cable.appendChild(element('span', 'cable-tick', { top: y + 'px', left: contentRight + 'px', width: (geometry.x - contentRight) + 'px' })),
      cable.appendChild(element('span', 'cable-node', { top: (y - 4.5) + 'px', left: (geometry.x - 4.5) + 'px' }))
    ]);
    cablePort.style.top = (geometry.portY - 7) + 'px';
    cablePort.style.left = (geometry.x - 7) + 'px';
    updateCable();
  }

  // The wallpaper fades in as the hero scrolls away and drifts a little for depth.
  function updateWallpaper() {
    const viewport = innerHeight;
    const fade = clamp((viewport * 0.75 - stage.getBoundingClientRect().bottom) / (viewport * 0.55), 0, 1);
    wallpaper.style.opacity = fixed(fade, 3);
    wallpaperVisible = fade > 0;
    const scrollable = root.scrollHeight - viewport;
    const progress = scrollable > 0 ? scrollY / scrollable : 0;
    wallpaperPicture.style.transform = `translate(-50%, ${fixed(-50 + 6 - 12 * progress, 2)}%)`;
  }

  // The data pulse follows the reader down the page, lights each section it passes, then the Contact port.
  function updateCable() {
    updateWallpaper();
    if (!geometry) return;
    geometry.picture = pageRect(picture);
    const readingLine = scrollY + innerHeight * 0.55;
    const c = cablePath(geometry, (readingLine - geometry.startY) / (geometry.portY - geometry.startY));
    cablePaths.forEach((p) => p.setAttribute('d', c.d));
    cableLit.style.strokeDasharray = c.dash;
    cablePulse.setAttribute('cx', c.pulseX);
    cablePulse.setAttribute('cy', c.pulseY);
    c.nodesLit.forEach((lit, i) => cableNodes[i].forEach((el) => el.classList.toggle('on', lit)));
    cablePort.classList.toggle('on', c.arrived);
  }

  let scrollQueued = false;
  addEventListener('scroll', () => {
    if (scrollQueued) return;
    scrollQueued = true;
    requestAnimationFrame(() => { scrollQueued = false; updateCable(); });
  }, { passive: true });
  addEventListener('resize', measure);
  document.fonts?.ready.then(measure);
  setTimeout(measure, 300);
  setTimeout(measure, 2800);

  /* ---------- project monitors: dark off screen, power on one after another each time they come into view ---------- */

  const projects = [...document.querySelectorAll('.project')];
  if ('IntersectionObserver' in window) {
    const timers = new Map(projects.map((p) => [p, []]));
    const isOn = new Set();
    projects.forEach((p) => p.classList.add('off'));
    const observer = new IntersectionObserver((entries) => {
      for (const { target: p, isIntersecting, intersectionRatio } of entries) {
        if (!isIntersecting) {
          timers.get(p).forEach(clearTimeout);
          timers.set(p, []);
          isOn.delete(p);
          p.classList.add('off');
          p.classList.remove('line');
          continue;
        }
        if (isOn.has(p) || intersectionRatio < 0.3) continue;
        isOn.add(p);
        const wait = Math.max(0, 2600 - performance.now()) + (innerWidth > 860 ? projects.indexOf(p) * 550 : 0);
        timers.set(p, [
          setTimeout(() => p.classList.add('line'), wait),
          setTimeout(() => p.classList.remove('off'), wait + 260),
          setTimeout(() => p.classList.remove('line'), wait + 560)
        ]);
      }
    }, { threshold: [0, 0.3] });
    projects.forEach((p) => observer.observe(p));
  }

  /* ---------- eyes and power button ---------- */

  // a click winks that eye; three quick clicks make the monitor happy (^ ^)
  let eyeClicks = [];
  eyes.forEach((el, i) => el.addEventListener('click', () => {
    if (power.offAt !== null) return;
    eyeClicks = eyeClicks.filter((at) => t - at < 10).concat(t);
    if (eyeClicks.length >= 3) {
      power.happyUntil = t + 18;
      eyeClicks = [];
    } else if (i === 0) {
      power.winkLeftUntil = t + 3;
    } else {
      power.winkRightUntil = t + 3;
    }
    draw();
  }));

  // off collapses the picture to a line and dims the neon; on replays the whole power-on
  const powerBtn = $('powerBtn');
  function setPower(on) {
    if (on) {
      power.offAt = null;
      power.bootAt = t;
    } else {
      power.offAt = t;
      if (!terminal.hidden) closeTerminal();
    }
    powerBtn.setAttribute('aria-label', on ? 'Turn the monitor off' : 'Turn the monitor on');
    powerBtn.classList.toggle('is-off', !on);
    $('powerLed').classList.toggle('is-off', !on);
    draw();
  }
  powerBtn.addEventListener('click', () => setPower(power.offAt !== null));

  /* ---------- terminal on the big monitor ---------- */

  const terminal = $('terminal');
  const output = $('terminalOutput');
  const input = $('terminalInput');

  function print(kind, text) {
    output.appendChild(element('div', 'line-' + kind)).textContent = text;
    output.scrollTop = output.scrollHeight;
  }

  function openTerminal() {
    if (power.offAt !== null) setPower(true);
    terminal.hidden = false;
    screen.classList.add('terminal-open');
    power.hold = true;
    if (!output.firstChild) print('dim', 'Type help to see what this can do.');
    const r = screen.getBoundingClientRect();
    if (r.top < 0 || r.bottom > innerHeight) {
      scrollTo({ top: scrollY + r.top - Math.max(16, (innerHeight - r.height) / 2), behavior: 'smooth' });
    }
    input.focus({ preventScroll: true });
  }

  function closeTerminal() {
    endSnake(false);
    terminal.hidden = true;
    screen.classList.remove('terminal-open');
    power.hold = false;
    if (document.activeElement === input) input.blur();
  }

  function run(raw) {
    print('cmd', '$ ' + raw);
    const { out, act } = runCommand(raw);
    out.forEach(([kind, text]) => print(kind, text));
    if (act === 'clear') output.textContent = '';
    else if (act === 'exit') closeTerminal();
    else if (act === 'game') startSnake();
    else if (act.startsWith('go:')) {
      // show the answer for a moment, then switch the monitor back and scroll to the section
      const target = act === 'go:top' ? root : $(act.slice(3));
      setTimeout(() => {
        closeTerminal();
        target?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 700);
    }
  }

  input.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter') return;
    run(input.value);
    input.value = '';
  });
  $('terminalToggle').addEventListener('click', () => (terminal.hidden ? openTerminal() : closeTerminal()));
  $('terminalHint').addEventListener('click', openTerminal);
  $('terminalClose').addEventListener('click', closeTerminal);

  /* ---------- snake ---------- */

  const snakeEl = $('snake');
  const snakeGrid = $('snakeGrid');
  const snakeScore = $('snakeScore');
  const snakeOver = $('snakeOver');
  const DIRECTIONS = {
    ArrowUp: [0, -1], w: [0, -1], W: [0, -1],
    ArrowDown: [0, 1], s: [0, 1], S: [0, 1],
    ArrowLeft: [-1, 0], a: [-1, 0], A: [-1, 0],
    ArrowRight: [1, 0], d: [1, 0], D: [1, 0]
  };
  let game = null;
  let best = 0;
  try { best = parseInt(localStorage.getItem('snakeBest') || '0', 10) || 0; } catch { /* storage blocked */ }

  function keepBest(score) {
    best = Math.max(best, score);
    try { localStorage.setItem('snakeBest', String(best)); } catch { /* private mode */ }
  }

  function renderSnake() {
    if (!game) return;
    snakeGrid.innerHTML = snakeGame.rows(game)
      .map((runs) => '<div>' + runs.map((r) => `<span class="snake-${r.kind}">${r.text}</span>`).join('') + '</div>')
      .join('');
    snakeScore.textContent = `score ${game.score}   best ${Math.max(best, game.score)}`;
    snakeOver.hidden = !game.over;
  }

  function startSnake() {
    game = snakeGame.create(SNAKE_COLS, SNAKE_ROWS, Date.now());
    snakeEl.hidden = false;
    input.blur();
    renderSnake();
  }

  function endSnake(report = true) {
    if (!game) return;
    const score = game.score;
    keepBest(score);
    game = null;
    snakeEl.hidden = true;
    if (report) {
      print('out', `snake: score ${score} (best ${best})`);
      input.focus({ preventScroll: true });
    }
  }

  function snakeKey(key) {
    if (!game) return;
    if (DIRECTIONS[key]) {
      if (!game.over) snakeGame.turn(game, DIRECTIONS[key]);
    } else if (key === 'Escape') {
      endSnake();
    } else if ((key === 'Enter' || key === ' ') && game.over) {
      keepBest(game.score);
      game = snakeGame.create(SNAKE_COLS, SNAKE_ROWS, Date.now());
      renderSnake();
    }
  }

  function stepSnake() {
    if (!game || game.over) return;
    snakeGame.step(game);
    if (game.over) keepBest(game.score);
    renderSnake();
  }

  $('snakeQuit').addEventListener('click', () => endSnake());
  snakeOver.addEventListener('click', () => snakeKey('Enter'));

  // phones: swipe on the picture to steer, tap to play again
  let touchStart = null;
  stage.addEventListener('touchstart', (e) => {
    if (game) touchStart = [e.touches[0].clientX, e.touches[0].clientY];
  }, { passive: true });
  stage.addEventListener('touchmove', (e) => { if (game) e.preventDefault(); }, { passive: false });
  stage.addEventListener('touchend', (e) => {
    if (!game || !touchStart) return;
    const dx = e.changedTouches[0].clientX - touchStart[0];
    const dy = e.changedTouches[0].clientY - touchStart[1];
    touchStart = null;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 18) {
      if (game.over) snakeKey('Enter');
      return;
    }
    snakeKey(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'ArrowRight' : 'ArrowLeft') : (dy > 0 ? 'ArrowDown' : 'ArrowUp'));
  });

  /* ---------- the painted keyboard ---------- */

  // Typing lights the matching painted key, clicking a painted key types it, and typing "help" opens the terminal.
  let typed = '';
  function spell(name) {
    if (name.length !== 1) return;
    typed = (typed + name).slice(-4);
    if (typed === 'help') {
      typed = '';
      openTerminal();
    }
  }

  function press(name) {
    if (game) return snakeKey(name);
    if (terminal.hidden) return spell(name);
    if (name === 'Enter') {
      run(input.value);
      input.value = '';
    } else if (name === 'Backspace') {
      input.value = input.value.slice(0, -1);
    } else if (name === 'Escape') {
      closeTerminal();
    } else if (name.length === 1) {
      input.value += name;
    }
  }

  const keyEls = KEYS.map((q, i) => {
    const key = element('button', 'key', { ...at(q), clipPath: q[4] });
    key.type = 'button';
    key.tabIndex = -1;
    key.setAttribute('aria-hidden', 'true');
    key.addEventListener('click', () => {
      light(i);
      press(q[5]);
    });
    return $('keys').appendChild(key);
  });

  const lightTimers = new Map();
  function light(i) {
    const key = keyEls[i];
    if (!key) return;
    key.classList.add('lit');
    clearTimeout(lightTimers.get(key));
    lightTimers.set(key, setTimeout(() => key.classList.remove('lit'), 140));
  }

  document.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const i = keyIndex(e.code, e.key);
    light(i);
    if (game) {
      if (DIRECTIONS[e.key] || [' ', 'Enter', 'Escape'].includes(e.key)) e.preventDefault();
      snakeKey(e.key);
      return;
    }
    if (e.key === 'Escape') {
      if (!terminal.hidden) closeTerminal();
      return;
    }
    const tag = e.target?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || e.target?.isContentEditable) return;
    if (i < 0 || KEYS[i][5].length !== 1) return;
    const wasClosed = terminal.hidden;
    spell(KEYS[i][5]);
    if (wasClosed && !terminal.hidden) e.preventDefault();
  });

  /* ---------- small things ---------- */

  // the phone menu closes when a link is chosen
  document.querySelectorAll('.menu a').forEach((a) => a.addEventListener('click', () => a.closest('details').removeAttribute('open')));

  /* ---------- the clock ---------- */

  draw();
  setInterval(() => {
    if (document.hidden) return;
    t += 1;
    draw();
    stepSnake();
  }, TICK_MS);
});
