// Every picture in the app. scene: 1 arcade, 2 night sea, 3 padel hall, 4 cafe.
const amber = [1, 0.55, 0.2], gold = [1, 0.68, 0.32], cyan = [0.1, 0.56, 1], teal = [0.08, 0.75, 0.85];
const arcade = { scene: 1, aperture: 0.02, focus: 8, fov: 1.05, wallCol: [0.74, 0.5, 0.31], fillCol: cyan, keyCol: amber, keyAmt: 1, fillAmt: 0.5, wet: 1 };
const sea = { scene: 2, aperture: 0.01, focus: 9, fov: 1.25, wallCol: [0.6, 0.5, 0.4], keyCol: [0.25, 0.6, 0.95], fillCol: [1, 0.66, 0.3], keyAmt: 1, fillAmt: 1, wet: 0 };
const padel = { scene: 3, aperture: 0.015, focus: 5, fov: 1.15, wallCol: [0.03, 0.17, 0.5], keyCol: [0.55, 0.85, 1], fillCol: amber, keyAmt: 1, fillAmt: 1, wet: 0 };
const cafe = { w: 600, h: 450, scene: 4, aperture: 0.06, focus: 4.6, fov: 1.7, wallCol: [0.34, 0.2, 0.12], keyCol: gold, fillCol: [0.2, 0.5, 1], keyAmt: 1, fillAmt: 1, wet: 0 };
export const SHOTS = {
  "intro": { ...arcade, w: 1280, h: 800, seed: 1, ro: [0, 1.35, 9.6], ta: [0, 2.35, 0], keyAmt: 1.25, fillAmt: 0.25, wet: 0.75 },
  "intro-tall": { ...arcade, w: 720, h: 1280, seed: 1, ro: [0, 1.3, 10], ta: [0, 2.75, 0], fov: 1.0, keyAmt: 1.25, fillAmt: 0.25, wet: 0.75 },
  "gate-avenue": { ...arcade, seed: 2, ro: [1.1, 1.5, 7], ta: [-0.8, 2.1, 0] },
  "metro-link": { ...arcade, seed: 3, ro: [0, 1.1, 9], ta: [0, 1.9, 0], keyAmt: 0.45, fillAmt: 1.6, wallCol: [0.5, 0.56, 0.66] },
  "galleria": { ...arcade, seed: 5, ro: [0.2, 0.5, 5.6], ta: [0, 3.1, -1.5], keyAmt: 1, fillAmt: 0.9 },
  "yas-mall": { ...arcade, seed: 6, ro: [-0.9, 1.3, 6.6], ta: [0.7, 2.4, 0], keyAmt: 1.1, wallCol: [0.76, 0.36, 0.22], fillCol: teal },
  "jumeirah-2": { ...sea, seed: 2, ro: [1.2, 1.7, 7.5], ta: [1.9, 1.9, -10] },
  "jumeirah-3": { ...sea, seed: 5, ro: [6.5, 1.2, 4.2], ta: [-2, 1.45, -8], keyCol: [0.16, 0.5, 0.75] },
  "umm-suqeim": { ...sea, seed: 8, ro: [-6, 3.1, 8], ta: [1.2, 1.1, -8], keyCol: [0.3, 0.45, 0.95] },
  "marsana": { ...sea, seed: 11, ro: [3.6, 1.5, 6.6], ta: [-0.4, 1.9, -9], keyCol: [0.1, 0.65, 0.75] },
  "padel-x": { ...padel, seed: 1, ro: [3.4, 0.85, 6.4], ta: [0, 1.3, -3] },
  "padel-pro": { ...padel, seed: 2, ro: [-3.6, 3.6, 8.2], ta: [1, 0.7, -2], wallCol: [0.02, 0.28, 0.26] },
  "active-maryah": { ...padel, seed: 3, ro: [1.9, 0.42, 5.2], ta: [0.9, 0.55, 0], focus: 2.1, aperture: 0.03, wallCol: [0.05, 0.13, 0.55] },
  "padelmania": { ...padel, seed: 4, ro: [-2.2, 1.1, 7.6], ta: [1.4, 1.5, -4], wallCol: [0.32, 0.1, 0.06], keyCol: [1, 0.86, 0.66] },
  "filli": { ...cafe, seed: 0.2, ro: [1.2, 1.7, 5.4], ta: [-0.1, 0.75, -0.2] },
  "casato": { ...cafe, seed: 4, ro: [-2.6, 1.15, 4.2], ta: [0.1, 0.8, -0.1], fillCol: teal, wallCol: [0.2, 0.2, 0.24] },
  "zaafaran": { ...cafe, seed: 9.5, ro: [0.3, 2.9, 5], ta: [-0.1, 0.62, 0], wallCol: [0.3, 0.13, 0.08] },
  "filli-abudhabi": { ...cafe, seed: 0.9, ro: [2.7, 0.75, 3.6], ta: [-0.1, 0.72, 0], aperture: 0.08, keyCol: amber },
  "high-street": { ...arcade, seed: 8, ro: [-1.2, 1.2, 8.2], ta: [0.5, 2.5, 0], keyAmt: 0.9, fillAmt: 0.8, wallCol: [0.78, 0.66, 0.52], fillCol: teal },
  "vendome": { ...arcade, seed: 9, ro: [0.9, 0.7, 6.2], ta: [-0.5, 2.8, -1], keyAmt: 1.3, fillAmt: 0.35, wallCol: [0.72, 0.62, 0.56] },
  "legtaifiya": { ...sea, seed: 14, ro: [-2.4, 1.4, 6.8], ta: [1.2, 1.8, -9], keyCol: [0.45, 0.35, 0.9] },
  "sports-dome": { ...padel, seed: 5, ro: [2.8, 2.4, 7.8], ta: [-0.8, 0.9, -2], wallCol: [0.24, 0.05, 0.16], keyCol: [0.8, 0.85, 1] },
  "doha-oasis": { ...padel, seed: 6, ro: [-1.6, 0.6, 5.8], ta: [-0.3, 0.9, -1], wallCol: [0.03, 0.22, 0.4], keyCol: [0.5, 0.95, 0.9] },
  "karaki": { ...cafe, seed: 6.3, ro: [-1.4, 2.1, 4.9], ta: [-0.1, 0.7, 0], wallCol: [0.14, 0.2, 0.26], fillCol: [0.3, 0.45, 1] },
  "chapati-karak": { ...cafe, seed: 2.6, ro: [1.9, 1.1, 4.4], ta: [-0.1, 0.74, -0.1], wallCol: [0.4, 0.2, 0.08], keyCol: amber },
};
