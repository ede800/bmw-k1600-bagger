import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

// --- 1. 3D MOTORCYCLE VIEWER (Three.js) ---
const container = document.getElementById('canvas-container');
const scene = new THREE.Scene();

const camera = new THREE.PerspectiveCamera(
  45,
  container.clientWidth / container.clientHeight,
  0.1,
  100
);
camera.position.set(3.4, 1.5, 3.2);

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setSize(container.clientWidth, container.clientHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;
container.appendChild(renderer.domElement);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.06;
controls.minDistance = 2.0;
controls.maxDistance = 7.5;
controls.maxPolarAngle = Math.PI / 2 - 0.04;
controls.autoRotate = true;
controls.autoRotateSpeed = 1.4;

// Lighting
const ambientLight = new THREE.AmbientLight(0xffffff, 0.7);
scene.add(ambientLight);

const keyLight = new THREE.DirectionalLight(0xffffff, 2.2);
keyLight.position.set(4, 6, 4);
keyLight.castShadow = true;
scene.add(keyLight);

const rimLight = new THREE.DirectionalLight(0x38bdf8, 1.4);
rimLight.position.set(-4, 3, -4);
scene.add(rimLight);

const fillLight = new THREE.PointLight(0x1c69d4, 1.2, 10);
fillLight.position.set(0, 1.5, 3);
scene.add(fillLight);

// Ground Studio Floor & Grid
const floorGeo = new THREE.CircleGeometry(6, 64);
const floorMat = new THREE.MeshStandardMaterial({
  color: 0x0d1017,
  roughness: 0.4,
  metalness: 0.2,
});
const floor = new THREE.Mesh(floorGeo, floorMat);
floor.rotation.x = -Math.PI / 2;
floor.receiveShadow = true;
scene.add(floor);

const grid = new THREE.GridHelper(10, 24, 0x1c69d4, 0x1e293b);
grid.position.y = 0.005;
scene.add(grid);

// Materials
const paintMaterial = new THREE.MeshStandardMaterial({
  color: 0x1a1d24,
  metalness: 0.75,
  roughness: 0.22,
});

const chromeMaterial = new THREE.MeshStandardMaterial({
  color: 0xe2e8f0,
  metalness: 0.95,
  roughness: 0.12,
});

const darkMetalMaterial = new THREE.MeshStandardMaterial({
  color: 0x22262e,
  metalness: 0.6,
  roughness: 0.45,
});

const tireMaterial = new THREE.MeshStandardMaterial({
  color: 0x111113,
  roughness: 0.85,
  metalness: 0.05,
});

const seatMaterial = new THREE.MeshStandardMaterial({
  color: 0x18181b,
  roughness: 0.75,
  metalness: 0.05,
});

const glassMaterial = new THREE.MeshPhysicalMaterial({
  color: 0x93c5fd,
  transparent: true,
  opacity: 0.35,
  roughness: 0.1,
  metalness: 0.1,
});

// Build Stylized BMW K 1600 Bagger
const bike = new THREE.Group();
scene.add(bike);

function createWheel(x, radius, width) {
  const wheelGroup = new THREE.Group();
  wheelGroup.position.set(x, radius, 0);

  const tire = new THREE.Mesh(
    new THREE.TorusGeometry(radius - 0.07, 0.075, 20, 48),
    tireMaterial
  );
  tire.castShadow = true;
  wheelGroup.add(tire);

  const rim = new THREE.Mesh(
    new THREE.CylinderGeometry(radius - 0.12, radius - 0.12, width * 0.7, 24),
    darkMetalMaterial
  );
  rim.rotation.x = Math.PI / 2;
  wheelGroup.add(rim);

  // Brake disc
  const disc = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 0.62, radius * 0.62, 0.015, 32),
    chromeMaterial
  );
  disc.rotation.x = Math.PI / 2;
  disc.position.z = width * 0.45;
  wheelGroup.add(disc);

  return wheelGroup;
}

// Front & Rear Wheels
const frontWheel = createWheel(1.05, 0.33, 0.14);
const rearWheel = createWheel(-0.98, 0.33, 0.2);
bike.add(frontWheel, rearWheel);

// Main Frame & Engine Block (Iconic Inline-6)
const engineBlock = new THREE.Mesh(
  new THREE.BoxGeometry(0.68, 0.42, 0.56),
  darkMetalMaterial
);
engineBlock.position.set(0.05, 0.48, 0);
engineBlock.castShadow = true;
bike.add(engineBlock);

// 6 Exhaust Headers (3 per side)
for (let i = 0; i < 3; i++) {
  for (const side of [-1, 1]) {
    const header = new THREE.Mesh(
      new THREE.CylinderGeometry(0.022, 0.022, 0.38, 12),
      chromeMaterial
    );
    header.position.set(0.22 - i * 0.12, 0.36, side * 0.29);
    header.rotation.z = 0.45;
    bike.add(header);
  }
}

// Dual Long Bagger Exhausts
for (const side of [-1, 1]) {
  const muffler = new THREE.Mesh(
    new THREE.CylinderGeometry(0.055, 0.068, 1.15, 20),
    chromeMaterial
  );
  muffler.rotation.z = Math.PI / 2 + 0.04;
  muffler.position.set(-0.62, 0.28, side * 0.28);
  muffler.castShadow = true;
  bike.add(muffler);
}

// Teardrop Fuel Tank
const tank = new THREE.Mesh(
  new THREE.BoxGeometry(0.72, 0.28, 0.44),
  paintMaterial
);
tank.position.set(0.18, 0.86, 0);
tank.rotation.z = -0.14;
tank.castShadow = true;
bike.add(tank);

// Front Fairing (Bagger Nose)
const fairing = new THREE.Mesh(
  new THREE.BoxGeometry(0.55, 0.46, 0.54),
  paintMaterial
);
fairing.position.set(0.72, 0.92, 0);
fairing.rotation.z = -0.32;
fairing.castShadow = true;
bike.add(fairing);

// Dual LED Headlights
for (const side of [-0.14, 0.14]) {
  const headlight = new THREE.Mesh(
    new THREE.CylinderGeometry(0.055, 0.055, 0.05, 20),
    new THREE.MeshBasicMaterial({ color: 0xe0f2fe })
  );
  headlight.rotation.z = Math.PI / 2;
  headlight.position.set(0.98, 0.88, side);
  bike.add(headlight);
}

// Short Bagger Windshield
const windshield = new THREE.Mesh(
  new THREE.BoxGeometry(0.04, 0.34, 0.44),
  glassMaterial
);
windshield.position.set(0.76, 1.24, 0);
windshield.rotation.z = 0.55;
bike.add(windshield);

// Duolever Front Fork
for (const side of [-0.11, 0.11]) {
  const fork = new THREE.Mesh(
    new THREE.CylinderGeometry(0.028, 0.028, 0.72, 16),
    chromeMaterial
  );
  fork.position.set(0.88, 0.64, side);
  fork.rotation.z = 0.44;
  bike.add(fork);
}

// Handlebars
const handlebar = new THREE.Mesh(
  new THREE.CylinderGeometry(0.018, 0.018, 0.78, 16),
  chromeMaterial
);
handlebar.rotation.x = Math.PI / 2;
handlebar.position.set(0.52, 1.06, 0);
bike.add(handlebar);

// 10.25" TFT Screen
const tft = new THREE.Mesh(
  new THREE.BoxGeometry(0.04, 0.14, 0.26),
  new THREE.MeshBasicMaterial({ color: 0x1c69d4 })
);
tft.position.set(0.66, 1.06, 0);
tft.rotation.z = 0.45;
bike.add(tft);

// Low-slung Bagger Seat
const seat = new THREE.Mesh(
  new THREE.BoxGeometry(0.68, 0.14, 0.36),
  seatMaterial
);
seat.position.set(-0.36, 0.72, 0);
seat.rotation.z = 0.08;
bike.add(seat);

// Iconic Low-Slung Bagger Saddlebags (Valises)
for (const side of [-1, 1]) {
  const bag = new THREE.Mesh(
    new THREE.BoxGeometry(0.78, 0.34, 0.22),
    paintMaterial
  );
  bag.position.set(-0.82, 0.56, side * 0.29);
  bag.rotation.z = 0.12;
  bag.castShadow = true;
  bike.add(bag);
}

// Rear Tail & LED Light
const tail = new THREE.Mesh(
  new THREE.BoxGeometry(0.45, 0.16, 0.3),
  paintMaterial
);
tail.position.set(-0.92, 0.68, 0);
tail.rotation.z = 0.22;
bike.add(tail);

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

  // Smooth inline-6 frequency sweep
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
