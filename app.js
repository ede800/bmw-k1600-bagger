import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

// --- 1. 3D MOTORCYCLE VIEWER (Three.js + Studio Reflections) ---
const container = document.getElementById('canvas-container');
const scene = new THREE.Scene();

const camera = new THREE.PerspectiveCamera(
  42,
  container.clientWidth / container.clientHeight,
  0.1,
  100
);
camera.position.set(3.1, 1.35, 2.9);

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setSize(container.clientWidth, container.clientHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.1;
container.appendChild(renderer.domElement);

// Studio Environment Map for realistic metallic paint & chrome reflections
const pmremGenerator = new THREE.PMREMGenerator(renderer);
scene.environment = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.06;
controls.minDistance = 1.9;
controls.maxDistance = 6.8;
controls.maxPolarAngle = Math.PI / 2 - 0.03;
controls.target.set(0, 0.65, 0);
controls.autoRotate = true;
controls.autoRotateSpeed = 1.2;

// Studio Lighting
const keyLight = new THREE.DirectionalLight(0xffffff, 2.0);
keyLight.position.set(4, 7, 4);
keyLight.castShadow = true;
keyLight.shadow.mapSize.set(1024, 1024);
scene.add(keyLight);

const rimLight = new THREE.DirectionalLight(0x38bdf8, 1.2);
rimLight.position.set(-4, 3, -4);
scene.add(rimLight);

// Ground Studio Floor & Subtle Grid
const floor = new THREE.Mesh(
  new THREE.CircleGeometry(6, 64),
  new THREE.MeshStandardMaterial({
    color: 0x0b0e14,
    roughness: 0.35,
    metalness: 0.25,
  })
);
floor.rotation.x = -Math.PI / 2;
floor.receiveShadow = true;
scene.add(floor);

const grid = new THREE.GridHelper(10, 24, 0x1c69d4, 0x1a2232);
grid.position.y = 0.004;
scene.add(grid);

// Realistic Materials
const paintMaterial = new THREE.MeshPhysicalMaterial({
  color: 0x1a1d24,
  metalness: 0.7,
  roughness: 0.18,
  clearcoat: 1.0,
  clearcoatRoughness: 0.08,
});

const chromeMaterial = new THREE.MeshStandardMaterial({
  color: 0xf1f5f9,
  metalness: 0.98,
  roughness: 0.08,
});

const darkMetalMaterial = new THREE.MeshStandardMaterial({
  color: 0x1e222a,
  metalness: 0.75,
  roughness: 0.35,
});

const tireMaterial = new THREE.MeshStandardMaterial({
  color: 0x121316,
  roughness: 0.85,
  metalness: 0.05,
});

const seatMaterial = new THREE.MeshStandardMaterial({
  color: 0x16161a,
  roughness: 0.65,
  metalness: 0.08,
});

const glassMaterial = new THREE.MeshPhysicalMaterial({
  color: 0xa5d8ff,
  transparent: true,
  opacity: 0.32,
  roughness: 0.05,
  metalness: 0.1,
  transmission: 0.4,
});

const redLedMaterial = new THREE.MeshBasicMaterial({ color: 0xff2a3a });
const whiteLedMaterial = new THREE.MeshBasicMaterial({ color: 0xe0f2fe });

// Build Sculpted BMW K 1600 Bagger
const bike = new THREE.Group();
scene.add(bike);

// Helper: Realistic Wheel with multi-spoke alloy rim, tire profile, and drilled brake discs
function createRealisticWheel(x, radius, width) {
  const wheel = new THREE.Group();
  wheel.position.set(x, radius, 0);

  // Tire (smooth torus)
  const tire = new THREE.Mesh(
    new THREE.TorusGeometry(radius - 0.065, 0.072, 28, 64),
    tireMaterial
  );
  tire.castShadow = true;
  wheel.add(tire);

  // Alloy Rim Barrel
  const rimBarrel = new THREE.Mesh(
    new THREE.CylinderGeometry(radius - 0.12, radius - 0.12, width * 0.75, 40, 1, true),
    darkMetalMaterial
  );
  rimBarrel.rotation.x = Math.PI / 2;
  wheel.add(rimBarrel);

  // Center Hub
  const hub = new THREE.Mesh(
    new THREE.CylinderGeometry(0.06, 0.06, width * 0.85, 24),
    darkMetalMaterial
  );
  hub.rotation.x = Math.PI / 2;
  wheel.add(hub);

  // 10 Y-Spokes
  for (let i = 0; i < 10; i++) {
    const angle = (i / 10) * Math.PI * 2;
    const spoke = new THREE.Mesh(
      new THREE.CylinderGeometry(0.011, 0.015, radius - 0.14, 8),
      darkMetalMaterial
    );
    spoke.position.set(
      Math.cos(angle) * ((radius - 0.14) / 2),
      Math.sin(angle) * ((radius - 0.14) / 2),
      0
    );
    spoke.rotation.z = angle + Math.PI / 2;
    wheel.add(spoke);
  }

  // Dual Brake Discs (front) or Single (rear)
  const discSides = x > 0 ? [-1, 1] : [1];
  for (const side of discSides) {
    const disc = new THREE.Mesh(
      new THREE.RingGeometry(0.09, radius * 0.58, 40),
      chromeMaterial
    );
    disc.position.z = side * (width * 0.42);
    wheel.add(disc);
  }

  return wheel;
}

const frontWheel = createRealisticWheel(1.06, 0.33, 0.14);
const rearWheel = createRealisticWheel(-0.96, 0.33, 0.2);
bike.add(frontWheel, rearWheel);

// Sculpted Engine Block (Inline-6) with rounded cylinder head & valve cover
const engineGroup = new THREE.Group();
engineGroup.position.set(0.06, 0.45, 0);

const crankCase = new THREE.Mesh(
  new THREE.CylinderGeometry(0.18, 0.2, 0.54, 24),
  darkMetalMaterial
);
crankCase.rotation.x = Math.PI / 2;
crankCase.castShadow = true;
engineGroup.add(crankCase);

const cylinderBank = new THREE.Mesh(
  new THREE.CylinderGeometry(0.14, 0.16, 0.52, 20),
  darkMetalMaterial
);
cylinderBank.rotation.x = Math.PI / 2;
cylinderBank.position.set(0.08, 0.16, 0);
engineGroup.add(cylinderBank);

const valveCover = new THREE.Mesh(
  new THREE.CylinderGeometry(0.08, 0.11, 0.54, 20),
  chromeMaterial
);
valveCover.rotation.x = Math.PI / 2;
valveCover.position.set(0.14, 0.28, 0);
engineGroup.add(valveCover);
bike.add(engineGroup);

// 6 Curved Exhaust Headers (TubeGeometry) flowing into Dual Tapered Bagger Mufflers
for (const side of [-1, 1]) {
  for (let i = 0; i < 3; i++) {
    const zOffset = side * (0.1 + i * 0.075);
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.24, 0.56, zOffset),
      new THREE.Vector3(0.32, 0.36, zOffset * 1.15),
      new THREE.Vector3(0.1, 0.24, side * 0.25),
      new THREE.Vector3(-0.2, 0.24, side * 0.26),
    ]);
    const header = new THREE.Mesh(
      new THREE.TubeGeometry(curve, 20, 0.02, 10, false),
      chromeMaterial
    );
    bike.add(header);
  }

  // Tapered Long Bagger Muffler
  const muffler = new THREE.Mesh(
    new THREE.CylinderGeometry(0.052, 0.068, 1.1, 24),
    chromeMaterial
  );
  muffler.rotation.z = Math.PI / 2 + 0.03;
  muffler.position.set(-0.72, 0.26, side * 0.27);
  muffler.castShadow = true;
  bike.add(muffler);
}

// Sculpted Teardrop Fuel Tank (ExtrudeGeometry with smooth bevels)
const tankShape = new THREE.Shape();
tankShape.moveTo(-0.32, -0.05);
tankShape.quadraticCurveTo(-0.1, 0.22, 0.22, 0.16);
tankShape.quadraticCurveTo(0.4, 0.12, 0.38, -0.04);
tankShape.quadraticCurveTo(0.0, -0.1, -0.32, -0.05);

const tankGeo = new THREE.ExtrudeGeometry(tankShape, {
  depth: 0.34,
  bevelEnabled: true,
  bevelSegments: 8,
  steps: 2,
  bevelSize: 0.08,
  bevelThickness: 0.08,
});
tankGeo.center();
const tank = new THREE.Mesh(tankGeo, paintMaterial);
tank.position.set(0.16, 0.86, 0);
tank.castShadow = true;
bike.add(tank);

// Sculpted Aerodynamic Front Fairing
const fairingShape = new THREE.Shape();
fairingShape.moveTo(-0.22, -0.18);
fairingShape.quadraticCurveTo(0.12, -0.22, 0.34, -0.04);
fairingShape.quadraticCurveTo(0.38, 0.12, 0.15, 0.24);
fairingShape.quadraticCurveTo(-0.12, 0.2, -0.22, -0.18);

const fairingGeo = new THREE.ExtrudeGeometry(fairingShape, {
  depth: 0.42,
  bevelEnabled: true,
  bevelSegments: 8,
  steps: 2,
  bevelSize: 0.09,
  bevelThickness: 0.09,
});
fairingGeo.center();
const fairing = new THREE.Mesh(fairingGeo, paintMaterial);
fairing.position.set(0.72, 0.88, 0);
fairing.castShadow = true;
bike.add(fairing);

// Dual Angel-Eye LED Headlights
for (const side of [-0.14, 0.14]) {
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(0.052, 0.008, 12, 32),
    whiteLedMaterial
  );
  ring.rotation.y = Math.PI / 2;
  ring.position.set(1.06, 0.87, side);
  bike.add(ring);
}

// Curved Bagger Windshield
const windshield = new THREE.Mesh(
  new THREE.CylinderGeometry(0.28, 0.32, 0.32, 24, 1, true, -Math.PI * 0.32, Math.PI * 0.64),
  glassMaterial
);
windshield.rotation.y = Math.PI / 2;
windshield.rotation.z = -0.55;
windshield.position.set(0.68, 1.15, 0);
bike.add(windshield);

// Duolever Front Fork
for (const side of [-0.1, 0.1]) {
  const fork = new THREE.Mesh(
    new THREE.CylinderGeometry(0.026, 0.026, 0.72, 16),
    chromeMaterial
  );
  fork.position.set(0.88, 0.62, side);
  fork.rotation.z = 0.44;
  bike.add(fork);
}

// Front Fender (curved arc)
const fender = new THREE.Mesh(
  new THREE.CylinderGeometry(0.36, 0.36, 0.16, 24, 1, true, -Math.PI * 0.25, Math.PI * 0.5),
  paintMaterial
);
fender.rotation.x = Math.PI / 2;
fender.rotation.z = -0.4;
fender.position.set(1.06, 0.33, 0);
bike.add(fender);

// Handlebars & 10.25" TFT Cockpit
const handlebar = new THREE.Mesh(
  new THREE.CylinderGeometry(0.016, 0.016, 0.76, 16),
  chromeMaterial
);
handlebar.rotation.x = Math.PI / 2;
handlebar.position.set(0.5, 1.04, 0);
bike.add(handlebar);

const tft = new THREE.Mesh(
  new THREE.BoxGeometry(0.025, 0.12, 0.24),
  new THREE.MeshBasicMaterial({ color: 0x1c69d4 })
);
tft.position.set(0.64, 1.04, 0);
tft.rotation.z = 0.48;
bike.add(tft);

// Sculpted Two-Up Touring Seat
const seatCurve = new THREE.Shape();
seatCurve.moveTo(-0.36, 0.05);
seatCurve.quadraticCurveTo(-0.15, -0.06, 0.1, -0.05);
seatCurve.quadraticCurveTo(0.28, -0.02, 0.32, 0.08);
seatCurve.lineTo(0.32, -0.08);
seatCurve.lineTo(-0.36, -0.08);

const seatGeo = new THREE.ExtrudeGeometry(seatCurve, {
  depth: 0.28,
  bevelEnabled: true,
  bevelSegments: 6,
  bevelSize: 0.05,
  bevelThickness: 0.05,
});
seatGeo.center();
const seat = new THREE.Mesh(seatGeo, seatMaterial);
seat.position.set(-0.36, 0.71, 0);
bike.add(seat);

// Iconic Low-Slung Bagger Saddlebags (Curved ExtrudeGeometry)
const bagShape = new THREE.Shape();
bagShape.moveTo(-0.42, -0.14);
bagShape.quadraticCurveTo(0.0, -0.18, 0.38, -0.08);
bagShape.quadraticCurveTo(0.42, 0.1, 0.28, 0.16);
bagShape.quadraticCurveTo(-0.1, 0.14, -0.42, 0.02);

const bagGeo = new THREE.ExtrudeGeometry(bagShape, {
  depth: 0.16,
  bevelEnabled: true,
  bevelSegments: 6,
  bevelSize: 0.04,
  bevelThickness: 0.04,
});
bagGeo.center();

for (const side of [-1, 1]) {
  const bag = new THREE.Mesh(bagGeo, paintMaterial);
  bag.position.set(-0.84, 0.56, side * 0.27);
  bag.castShadow = true;
  bike.add(bag);

  // Integrated Red LED Tail Light Strip
  const tailLed = new THREE.Mesh(
    new THREE.BoxGeometry(0.02, 0.12, 0.04),
    redLedMaterial
  );
  tailLed.position.set(-1.26, 0.55, side * 0.27);
  tailLed.rotation.z = -0.2;
  bike.add(tailLed);
}

// Animation Loop
function animate() {
  requestAnimationFrame(animate);
  controls.update();
  renderer.render(scene, camera);
}
animate();

// Responsive Resize
window.addEventListener('resize', () => {
  if (!container) return;
  camera.aspect = container.clientWidth / container.clientHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(container.clientWidth, container.clientHeight);
});

// --- 2. VIEWER CONTROLS (Color, Hotspots, Auto-Rotate, Engine Rev) ---
const swatches = document.querySelectorAll('.swatch');
const colorLabel = document.getElementById('color-name');

swatches.forEach((btn) => {
  btn.addEventListener('click', () => {
    swatches.forEach((s) => s.classList.remove('active'));
    btn.classList.add('active');
    paintMaterial.color.set(btn.dataset.color);
    colorLabel.textContent = btn.dataset.name;
  });
});

const hotspotsData = {
  engine: {
    title: '6-Cylindres en Ligne (1 649 cm³)',
    desc: '160 ch et 180 Nm de couple. Un moteur d’une onctuosité légendaire, capable de reprendre dès 1 000 tr/min sans à-coups.',
    camPos: [1.8, 0.9, 2.2],
  },
  duolever: {
    title: 'Train avant BMW Duolever',
    desc: 'Dissocie la direction de l’amortissement pour une stabilité impériale au freinage et une précision chirurgicale en courbe.',
    camPos: [2.4, 1.0, 1.8],
  },
  bags: {
    title: 'Valises Bagger intégrées',
    desc: 'Silhouette basse et fuselée avec valises latérales verrouillables, feux LED intégrés et 37L de capacité par côté.',
    camPos: [-2.2, 1.1, 2.0],
  },
  tft: {
    title: 'Cockpit TFT 10,25" Connecté',
    desc: 'Écran haute définition avec navigation cartographique intégrée, gestion des modes de conduite et connectivité smartphone.',
    camPos: [0.2, 1.7, 1.4],
  },
};

const hotspotInfo = document.getElementById('hotspot-info');
const hotspotTitle = document.getElementById('hotspot-title');
const hotspotDesc = document.getElementById('hotspot-desc');
const closeHotspot = document.getElementById('close-hotspot');

document.querySelectorAll('.btn-chip').forEach((chip) => {
  chip.addEventListener('click', () => {
    const data = hotspotsData[chip.dataset.hotspot];
    if (!data) return;
    hotspotTitle.textContent = data.title;
    hotspotDesc.textContent = data.desc;
    hotspotInfo.classList.remove('hidden');
    controls.autoRotate = false;
    document.getElementById('btn-autorotate').classList.remove('active');
    camera.position.set(...data.camPos);
  });
});

closeHotspot.addEventListener('click', () => {
  hotspotInfo.classList.add('hidden');
});

const btnAutoRotate = document.getElementById('btn-autorotate');
btnAutoRotate.addEventListener('click', () => {
  controls.autoRotate = !controls.autoRotate;
  btnAutoRotate.classList.toggle('active', controls.autoRotate);
});

// Web Audio API 6-Cylinder Rev Simulation
document.getElementById('btn-rev').addEventListener('click', () => {
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return;
  const ctx = new AudioCtx();
  const now = ctx.currentTime;

  const osc1 = ctx.createOscillator();
  const osc2 = ctx.createOscillator();
  const gain = ctx.createGain();
  const filter = ctx.createBiquadFilter();

  osc1.type = 'sawtooth';
  osc2.type = 'triangle';
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(320, now);
  filter.frequency.exponentialRampToValueAtTime(1200, now + 0.45);
  filter.frequency.exponentialRampToValueAtTime(260, now + 1.4);

  osc1.frequency.setValueAtTime(65, now);
  osc1.frequency.exponentialRampToValueAtTime(210, now + 0.45);
  osc1.frequency.exponentialRampToValueAtTime(60, now + 1.4);

  osc2.frequency.setValueAtTime(130, now);
  osc2.frequency.exponentialRampToValueAtTime(420, now + 0.45);
  osc2.frequency.exponentialRampToValueAtTime(120, now + 1.4);

  gain.gain.setValueAtTime(0.01, now);
  gain.gain.linearRampToValueAtTime(0.22, now + 0.15);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 1.45);

  osc1.connect(filter);
  osc2.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);

  osc1.start(now);
  osc2.start(now);
  osc1.stop(now + 1.5);
  osc2.stop(now + 1.5);
});

// --- 3. MINI QUIZ "POUR QUI ?" ---
const quizQuestions = [
  {
    q: '1. Quel est votre terrain de jeu principal ?',
    opts: [
      { text: 'Longs trajets, nationales & autoroutes', score: 2 },
      { text: 'Centre-ville dense et trajets de 5 km', score: 0 },
      { text: 'Balades du dimanche en duo', score: 1 },
    ],
  },
  {
    q: '2. Que recherchez-vous côté moteur ?',
    opts: [
      { text: 'La souplesse et la noblesse d’un 6-cylindres', score: 2 },
      { text: 'Un gros V-Twin qui vibre à l’américaine', score: 0 },
      { text: 'Un moteur vif et polyvalent', score: 1 },
    ],
  },
  {
    q: '3. Le poids de 344 kg vous fait-il peur ?',
    opts: [
      { text: 'Non, avec la marche arrière et l’équilibre BMW ça passe', score: 2 },
      { text: 'Oui, je préfère une moto légère sous 220 kg', score: 0 },
      { text: 'Un peu, mais je privilégie le confort', score: 1 },
    ],
  },
];

let currentQ = 0;
let totalScore = 0;

const quizContent = document.getElementById('quiz-content');
const quizQuestion = document.getElementById('quiz-question');
const quizOptions = document.getElementById('quiz-options');
const quizResult = document.getElementById('quiz-result');
const quizVerdict = document.getElementById('quiz-verdict');
const quizDetail = document.getElementById('quiz-detail');

function renderQuiz() {
  const q = quizQuestions[currentQ];
  quizQuestion.textContent = q.q;
  quizOptions.innerHTML = '';
  q.opts.forEach((opt) => {
    const btn = document.createElement('button');
    btn.className = 'btn btn-outline quiz-opt';
    btn.textContent = opt.text;
    btn.addEventListener('click', () => {
      totalScore += opt.score;
      currentQ++;
      if (currentQ < quizQuestions.length) {
        renderQuiz();
      } else {
        showQuizResult();
      }
    });
    quizOptions.appendChild(btn);
  });
}

function showQuizResult() {
  quizContent.classList.add('hidden');
  quizResult.classList.remove('hidden');
  if (totalScore >= 5) {
    quizVerdict.textContent = '100% compatible : La K 1600 Bagger est faite pour vous !';
    quizDetail.textContent =
      'Vous allez adorer son 6-cylindres en ligne, son confort royal sur longue distance et sa tenue de route chirurgicale.';
  } else if (totalScore >= 3) {
    quizVerdict.textContent = 'À essayer en concession !';
    quizDetail.textContent =
      'Elle correspond à une bonne partie de vos attentes. Un essai routier vous confirmera si son gabarit vous convient.';
  } else {
    quizVerdict.textContent = 'Pas idéale pour votre usage';
    quizDetail.textContent =
      'Pour de la ville ou de la légèreté, une BMW R 1250 R ou F 900 XR sera nettement plus adaptée.';
  }
}

document.getElementById('quiz-reset').addEventListener('click', () => {
  currentQ = 0;
  totalScore = 0;
  quizResult.classList.add('hidden');
  quizContent.classList.remove('hidden');
  renderQuiz();
});

renderQuiz();
