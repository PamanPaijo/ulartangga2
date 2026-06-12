import * as THREE from 'three';
import { OrbitControls } from './addons/OrbitControls.js';

// Tunggu font siap supaya angka di papan memakai Baloo 2
try { await document.fonts.load("800 52px 'Baloo 2'"); } catch (e) {}

/* ============================================================
   ULAR TANGGA 3D — game untuk anak, 2-4 pemain (manusia/komputer)
   ============================================================ */

// ---------- Konfigurasi papan ----------
const TANGGA = { 4:14, 9:31, 20:38, 28:84, 40:59, 51:67, 63:81, 71:91 };
const ULAR   = { 17:7, 54:34, 62:19, 64:60, 87:24, 93:73, 95:75, 98:79 };

const WARNA_PEMAIN = [0xFF5D73, 0x4FA3F7, 0xFFC93C, 0xB07CF7];
const WARNA_CSS    = ['#FF5D73', '#4FA3F7', '#FFC93C', '#B07CF7'];
const AVATAR       = ['🐱', '🐶', '🐰', '🐸'];
const NAMA_DEFAULT = ['Kucing', 'Anjing', 'Kelinci', 'Katak'];
const WARNA_ULAR   = [0xFF5D73, 0x9C6BD6, 0x3FA86B];

// ---------- Posisi kotak ----------
function posKotak(n) { // n: 1..100 -> Vector3 di permukaan papan
  const i = n - 1;
  const baris = Math.floor(i / 10);
  let kolom = i % 10;
  if (baris % 2 === 1) kolom = 9 - kolom;
  return new THREE.Vector3(kolom - 4.5, 0.22, 4.5 - baris);
}
// Offset kecil per pemain agar pion tidak bertumpuk
const OFFSET = [new THREE.Vector3(-0.18,0,-0.18), new THREE.Vector3(0.18,0,-0.18),
                new THREE.Vector3(-0.18,0,0.18),  new THREE.Vector3(0.18,0,0.18)];

// ---------- Scene ----------
const kanvas = document.getElementById('scene');
const renderer = new THREE.WebGLRenderer({ canvas: kanvas, antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const scene = new THREE.Scene();
const kamera = new THREE.PerspectiveCamera(46, 1, 0.1, 100);
kamera.position.set(0, 10.5, 9.6);

const kontrol = new OrbitControls(kamera, renderer.domElement);
kontrol.target.set(0, 0, 0.4);
kontrol.enableDamping = true;
kontrol.dampingFactor = 0.08;
kontrol.enablePan = false;
kontrol.minDistance = 6; kontrol.maxDistance = 20;
kontrol.maxPolarAngle = Math.PI * 0.46;
kontrol.minPolarAngle = Math.PI * 0.12;

scene.add(new THREE.HemisphereLight(0xeaf7ff, 0x9fcf6e, 1.0));
const matahari = new THREE.DirectionalLight(0xfff4d6, 1.8);
matahari.position.set(6, 12, 5);
matahari.castShadow = true;
matahari.shadow.mapSize.set(1024, 1024);
const sc = matahari.shadow.camera;
sc.left = -8; sc.right = 8; sc.top = 8; sc.bottom = -8; sc.far = 30;
scene.add(matahari);

// Awan dekoratif
function buatAwan(x, y, z, s) {
  const g = new THREE.Group();
  const m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1 });
  [[0,0,0,1],[ .8,.1,.1,.7],[-.8,.05,-.1,.75],[.3,.4,0,.6],[-.3,.35,.1,.55]].forEach(([a,b,c,r]) => {
    const bola = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 10), m);
    bola.position.set(a, b, c); g.add(bola);
  });
  g.position.set(x, y, z); g.scale.setScalar(s);
  scene.add(g);
  return g;
}
const awan = [buatAwan(-8, 5.5, -6, 1), buatAwan(8.5, 6.5, -4, .8), buatAwan(0, 7, -9, 1.2)];

// ---------- Papan ----------
const grupPapan = new THREE.Group();
scene.add(grupPapan);

const alas = new THREE.Mesh(
  new THREE.BoxGeometry(11.4, 0.5, 11.4),
  new THREE.MeshStandardMaterial({ color: 0x79B843, roughness: 0.9 })
);
alas.position.y = -0.25;
alas.receiveShadow = true;
grupPapan.add(alas);

function teksturAngka(n, warnaBg) {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const x = c.getContext('2d');
  x.fillStyle = warnaBg; x.fillRect(0, 0, 128, 128);
  x.fillStyle = 'rgba(43,58,74,0.85)';
  x.font = `800 ${n === 100 ? 44 : 52}px 'Baloo 2', 'Comic Sans MS', sans-serif`;
  x.textAlign = 'center'; x.textBaseline = 'middle';
  x.fillText(n === 100 ? '🏁' : String(n), 64, 70);
  const t = new THREE.CanvasTexture(c);
  t.anisotropy = 4;
  return t;
}

const geoKotak = new THREE.BoxGeometry(0.96, 0.22, 0.96);
for (let n = 1; n <= 100; n++) {
  const i = n - 1, baris = Math.floor(i / 10), kolom = i % 10;
  let bg = ((baris + kolom) % 2 === 0) ? '#FFF6E3' : '#DFF3D0';
  if (n === 1)  bg = '#BDE8F5';
  if (n === 100) bg = '#FFE08A';
  if (ULAR[n])   bg = '#FFD9DF';
  if (TANGGA[n]) bg = '#FFF1C2';
  const samping = new THREE.MeshStandardMaterial({ color: 0xE8DBC0, roughness: .9 });
  const atas = new THREE.MeshStandardMaterial({ map: teksturAngka(n, bg), roughness: .85 });
  const bawah = new THREE.MeshStandardMaterial({ color: 0xC9B998 });
  const kotak = new THREE.Mesh(geoKotak, [samping, samping, atas, bawah, samping, samping]);
  const p = posKotak(n);
  kotak.position.set(p.x, 0.11, p.z);
  kotak.receiveShadow = true;
  grupPapan.add(kotak);
}

// ---------- Helper bentuk ----------
function silinderAntara(a, b, radius, material) {
  const arah = new THREE.Vector3().subVectors(b, a);
  const panjang = arah.length();
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, panjang, 10), material);
  mesh.position.copy(a).addScaledVector(arah, 0.5);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), arah.clone().normalize());
  mesh.castShadow = true;
  return mesh;
}

// ---------- Tangga ----------
const dataTangga = {}; // awal -> {a:Vector3, b:Vector3}
const matKayu  = new THREE.MeshStandardMaterial({ color: 0xFFC93C, roughness: .7 });
const matKayu2 = new THREE.MeshStandardMaterial({ color: 0xE8A800, roughness: .7 });

for (const [awalS, akhirS] of Object.entries(TANGGA)) {
  const awal = +awalS, akhir = +akhirS;
  const pA = posKotak(awal).clone(); pA.y = 0.28;
  const pB = posKotak(akhir).clone(); pB.y = 0.95;
  dataTangga[awal] = { a: pA.clone(), b: pB.clone() };

  const arah = new THREE.Vector3().subVectors(pB, pA).normalize();
  const samping = new THREE.Vector3().crossVectors(arah, new THREE.Vector3(0, 1, 0)).normalize().multiplyScalar(0.17);
  const g = new THREE.Group();
  g.add(silinderAntara(pA.clone().add(samping), pB.clone().add(samping), 0.05, matKayu));
  g.add(silinderAntara(pA.clone().sub(samping), pB.clone().sub(samping), 0.05, matKayu));
  const jumlahAnak = Math.max(3, Math.round(pA.distanceTo(pB) / 0.55));
  for (let i = 1; i < jumlahAnak; i++) {
    const t = i / jumlahAnak;
    const tengah = new THREE.Vector3().lerpVectors(pA, pB, t);
    g.add(silinderAntara(tengah.clone().add(samping), tengah.clone().sub(samping), 0.035, matKayu2));
  }
  grupPapan.add(g);
}

// ---------- Ular ----------
const dataUlar = {}; // awal(kepala) -> {curve}
const kepalaUlarList = [];
let idxWarnaUlar = 0;

for (const [kepalaS, ekorS] of Object.entries(ULAR)) {
  const kepalaN = +kepalaS, ekorN = +ekorS;
  const pKepala = posKotak(kepalaN).clone(); pKepala.y = 0.55;
  const pEkor = posKotak(ekorN).clone(); pEkor.y = 0.3;

  const arah = new THREE.Vector3().subVectors(pEkor, pKepala);
  const samping = new THREE.Vector3().crossVectors(arah, new THREE.Vector3(0, 1, 0)).normalize();
  const titik = [];
  const segmen = 7;
  for (let i = 0; i <= segmen; i++) {
    const t = i / segmen;
    const p = new THREE.Vector3().lerpVectors(pKepala, pEkor, t);
    p.addScaledVector(samping, Math.sin(t * Math.PI * 2.5) * 0.32);
    p.y += Math.sin(t * Math.PI) * 0.18;
    titik.push(p);
  }
  const curve = new THREE.CatmullRomCurve3(titik);
  dataUlar[kepalaN] = { curve };

  const warna = WARNA_ULAR[idxWarnaUlar++ % WARNA_ULAR.length];
  const matBadan = new THREE.MeshStandardMaterial({ color: warna, roughness: .55 });
  const badan = new THREE.Mesh(new THREE.TubeGeometry(curve, 48, 0.12, 10, false), matBadan);
  badan.castShadow = true;
  grupPapan.add(badan);

  // ekor lancip
  const ujung = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.3, 10), matBadan);
  const tEkor = curve.getPointAt(1), tDekat = curve.getPointAt(0.97);
  ujung.position.copy(tEkor);
  ujung.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),
    new THREE.Vector3().subVectors(tEkor, tDekat).normalize());
  grupPapan.add(ujung);

  // kepala + mata googly
  const kepala = new THREE.Group();
  kepala.add(new THREE.Mesh(new THREE.SphereGeometry(0.2, 16, 12), matBadan));
  const matPutih = new THREE.MeshStandardMaterial({ color: 0xffffff });
  const matHitam = new THREE.MeshStandardMaterial({ color: 0x222222 });
  for (const sisi of [-1, 1]) {
    const putih = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 8), matPutih);
    putih.position.set(sisi * 0.1, 0.13, 0.1);
    const hitam = new THREE.Mesh(new THREE.SphereGeometry(0.038, 8, 6), matHitam);
    hitam.position.set(sisi * 0.1, 0.14, 0.165);
    kepala.add(putih, hitam);
  }
  const lidah = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.02, 0.16),
    new THREE.MeshStandardMaterial({ color: 0xD92B4B }));
  lidah.position.set(0, -0.02, 0.26);
  kepala.add(lidah);
  kepala.position.copy(pKepala);
  kepala.lookAt(pKepala.clone().add(new THREE.Vector3(0, 0, 1)));
  kepala.castShadow = true;
  grupPapan.add(kepala);
  kepalaUlarList.push({ kepala, dasarY: pKepala.y, fase: Math.random() * Math.PI * 2 });
}

// ---------- Pion ----------
function buatPion(warna) {
  const g = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ color: warna, roughness: .4 });
  const badan = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.42, 14), mat);
  badan.position.y = 0.21;
  const kepala = new THREE.Mesh(new THREE.SphereGeometry(0.14, 14, 10), mat);
  kepala.position.y = 0.48;
  const matPutih = new THREE.MeshStandardMaterial({ color: 0xffffff });
  const matHitam = new THREE.MeshStandardMaterial({ color: 0x222222 });
  for (const sisi of [-1, 1]) {
    const putih = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 6), matPutih);
    putih.position.set(sisi * 0.06, 0.51, 0.1);
    const hitam = new THREE.Mesh(new THREE.SphereGeometry(0.022, 6, 5), matHitam);
    hitam.position.set(sisi * 0.06, 0.515, 0.135);
    g.add(putih, hitam);
  }
  badan.castShadow = true; kepala.castShadow = true;
  g.add(badan, kepala);
  return g;
}

// ---------- Dadu 3D ----------
function teksturPip(nilai) {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const x = c.getContext('2d');
  x.fillStyle = '#ffffff'; x.fillRect(0, 0, 128, 128);
  x.strokeStyle = '#E0E6EE'; x.lineWidth = 10; x.strokeRect(5, 5, 118, 118);
  x.fillStyle = '#2B3A4A';
  const P = { 1:[[64,64]], 2:[[40,40],[88,88]], 3:[[36,36],[64,64],[92,92]],
    4:[[40,40],[88,40],[40,88],[88,88]], 5:[[38,38],[90,38],[64,64],[38,90],[90,90]],
    6:[[40,34],[88,34],[40,64],[88,64],[40,94],[88,94]] };
  for (const [px, py] of P[nilai]) { x.beginPath(); x.arc(px, py, 13, 0, 7); x.fill(); }
  return new THREE.CanvasTexture(c);
}
// urutan material box: +x,-x,+y,-y,+z,-z  ->  nilai 3,4,1,6,2,5 (sisi berlawanan = 7)
const dadu = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.9, 0.9),
  [3, 4, 1, 6, 2, 5].map(v => new THREE.MeshStandardMaterial({ map: teksturPip(v), roughness: .5 })));
dadu.castShadow = true;
const POS_DADU = new THREE.Vector3(6.6, 0.45, 3.2);
dadu.position.copy(POS_DADU);
scene.add(dadu);
const alasDadu = new THREE.Mesh(
  new THREE.CylinderGeometry(0.95, 1.05, 0.18, 24),
  new THREE.MeshStandardMaterial({ color: 0x5E9E33, roughness: .9 }));
alasDadu.position.set(POS_DADU.x, -0.09, POS_DADU.z);
alasDadu.receiveShadow = true;
scene.add(alasDadu);

const Q_NILAI = {
  1: new THREE.Quaternion(),
  6: new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1,0,0), Math.PI),
  2: new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1,0,0), -Math.PI/2),
  5: new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1,0,0),  Math.PI/2),
  3: new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,0,1),  Math.PI/2),
  4: new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,0,1), -Math.PI/2),
};

// ---------- Suara (WebAudio, tanpa file) ----------
let audioCtx = null;
let bisu = false;
try { bisu = localStorage.getItem('ut3d-bisu') === '1'; } catch (e) {}

function pastikanAudio() {
  if (!audioCtx) {
    try { audioCtx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {}
  }
  if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
}
function nada(freq, durasi, tipe = 'sine', vol = 0.18, mulai = 0) {
  if (bisu || !audioCtx) return;
  const t0 = audioCtx.currentTime + mulai;
  const o = audioCtx.createOscillator(), g = audioCtx.createGain();
  o.type = tipe; o.frequency.setValueAtTime(freq, t0);
  g.gain.setValueAtTime(vol, t0);
  g.gain.exponentialRampToValueAtTime(0.001, t0 + durasi);
  o.connect(g); g.connect(audioCtx.destination);
  o.start(t0); o.stop(t0 + durasi);
}
const suara = {
  kocok()  { for (let i = 0; i < 6; i++) nada(180 + Math.random()*300, .05, 'square', .07, i*.09); },
  loncat(i){ nada(330 + i*40, .09, 'sine', .12); },
  tangga() { [523,659,784,1047].forEach((f,i)=>nada(f,.14,'triangle',.16,i*.1)); },
  ular()   { if (bisu || !audioCtx) return;
             const t0 = audioCtx.currentTime;
             const o = audioCtx.createOscillator(), g = audioCtx.createGain();
             o.type='sawtooth'; o.frequency.setValueAtTime(600,t0);
             o.frequency.exponentialRampToValueAtTime(120,t0+.6);
             g.gain.setValueAtTime(.12,t0); g.gain.exponentialRampToValueAtTime(.001,t0+.6);
             o.connect(g); g.connect(audioCtx.destination); o.start(t0); o.stop(t0+.6); },
  menang() { [523,659,784,1047,784,1047,1319].forEach((f,i)=>nada(f,.18,'triangle',.18,i*.13)); },
  enam()   { [880,1100].forEach((f,i)=>nada(f,.12,'square',.12,i*.12)); },
};

// ---------- Animasi util ----------
function tunggu(ms) { return new Promise(r => setTimeout(r, ms)); }
function tween(durasi, onUpdate) {
  return new Promise(selesai => {
    const t0 = performance.now();
    function frame(t) {
      const k = Math.min((t - t0) / durasi, 1);
      onUpdate(k);
      if (k < 1) requestAnimationFrame(frame); else selesai();
    }
    requestAnimationFrame(frame);
  });
}
const easeOut = k => 1 - Math.pow(1 - k, 3);

// ---------- State permainan ----------
const state = {
  pemain: [],      // {nama, emoji, warnaIdx, cpu, pos, pion}
  giliran: 0,
  sibuk: false,
  selesai: false,
};

const elPlayers = document.getElementById('players');
const elPesan = document.getElementById('pesan');
const btnKocok = document.getElementById('btnKocok');
const btnSuara = document.getElementById('btnSuara');
const btnUlang = document.getElementById('btnUlang');
const layarMulai = document.getElementById('layarMulai');
const layarMenang = document.getElementById('layarMenang');

btnSuara.textContent = bisu ? '🔇' : '🔊';

let timerPesan = null;
function pesan(teks, lama = 1800) {
  elPesan.textContent = teks;
  elPesan.classList.add('tampil');
  clearTimeout(timerPesan);
  timerPesan = setTimeout(() => elPesan.classList.remove('tampil'), lama);
}

function posisiPion(idx, kotakN) {
  let p;
  if (kotakN <= 0) {
    p = posKotak(1).clone(); p.z += 1.05; // zona start di depan kotak 1
  } else {
    p = posKotak(kotakN).clone();
  }
  return p.add(OFFSET[idx]);
}

function gambarHUD() {
  elPlayers.innerHTML = '';
  state.pemain.forEach((pl, i) => {
    const chip = document.createElement('div');
    chip.className = 'chip' + (i === state.giliran && !state.selesai ? ' aktif' : '');
    chip.innerHTML = `<span class="ava" style="background:${WARNA_CSS[pl.warnaIdx]}">${pl.emoji}</span>
      <span>${pl.nama}${pl.cpu ? ' 🤖' : ''}<span class="kotak">kotak ${pl.pos || '-'}</span></span>`;
    elPlayers.appendChild(chip);
  });
}

// ---------- Layar pengaturan ----------
let jumlahPemain = 3;
const slotCpu = [false, false, false, false]; // pemain 1 selalu manusia
const elSlot = document.getElementById('slotPemain');

function gambarSlot() {
  elSlot.innerHTML = '';
  for (let i = 0; i < jumlahPemain; i++) {
    const div = document.createElement('div');
    div.className = 'slot';
    div.innerHTML = `<span class="ava" style="background:${WARNA_CSS[i]}">${AVATAR[i]}</span>
      <span class="nama">${NAMA_DEFAULT[i]}</span>`;
    const btn = document.createElement('button');
    btn.className = 'jenis';
    btn.textContent = i === 0 ? '🧒 Kamu' : (slotCpu[i] ? '🤖 Komputer' : '🧒 Manusia');
    if (i > 0) btn.addEventListener('click', () => { slotCpu[i] = !slotCpu[i]; gambarSlot(); });
    else btn.disabled = true;
    div.appendChild(btn);
    elSlot.appendChild(div);
  }
}
document.querySelectorAll('#pilihJumlah button').forEach(b => {
  b.addEventListener('click', () => {
    document.querySelectorAll('#pilihJumlah button').forEach(x => x.classList.remove('pilih'));
    b.classList.add('pilih');
    jumlahPemain = +b.dataset.n;
    gambarSlot();
  });
});
gambarSlot();

function mulaiPermainan() {
  // bersihkan pion lama
  state.pemain.forEach(pl => scene.remove(pl.pion));
  state.pemain = [];
  for (let i = 0; i < jumlahPemain; i++) {
    const pion = buatPion(WARNA_PEMAIN[i]);
    pion.position.copy(posisiPion(i, 0));
    scene.add(pion);
    state.pemain.push({ nama: NAMA_DEFAULT[i], emoji: AVATAR[i], warnaIdx: i, cpu: i > 0 && slotCpu[i], pos: 0, pion });
  }
  state.giliran = 0;
  state.sibuk = false;
  state.selesai = false;
  dadu.position.copy(POS_DADU);
  dadu.quaternion.copy(Q_NILAI[1]);
  layarMulai.hidden = true;
  layarMenang.hidden = true;
  gambarHUD();
  pesan(`Giliran ${state.pemain[0].emoji} ${state.pemain[0].nama}!`);
  cekGiliranCpu();
}

document.getElementById('btnMulai').addEventListener('click', () => { pastikanAudio(); mulaiPermainan(); });
document.getElementById('btnLagi').addEventListener('click', () => { layarMenang.hidden = true; layarMulai.hidden = false; });
btnUlang.addEventListener('click', () => {
  if (state.sibuk) return;
  layarMulai.hidden = false;
});
btnSuara.addEventListener('click', () => {
  bisu = !bisu;
  btnSuara.textContent = bisu ? '🔇' : '🔊';
  try { localStorage.setItem('ut3d-bisu', bisu ? '1' : '0'); } catch (e) {}
  pastikanAudio();
});

// ---------- Lempar dadu ----------
async function animasiDadu(nilai) {
  suara.kocok();
  const qAwal = dadu.quaternion.clone();
  const qAcak = new THREE.Quaternion().setFromEuler(
    new THREE.Euler(Math.random()*9, Math.random()*9, Math.random()*9));
  const qAkhir = Q_NILAI[nilai].clone()
    .premultiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0), Math.random()*Math.PI*2));
  const y0 = POS_DADU.y;
  await tween(1100, k => {
    // dua lompatan
    const lompat = Math.abs(Math.sin(k * Math.PI * 2)) * (1 - k) * 2.2;
    dadu.position.y = y0 + lompat;
    if (k < 0.65) {
      dadu.quaternion.slerpQuaternions(qAwal, qAcak, k / 0.65);
    } else {
      dadu.quaternion.slerpQuaternions(qAcak, qAkhir, easeOut((k - 0.65) / 0.35));
    }
  });
  dadu.position.y = y0;
  dadu.quaternion.copy(qAkhir);
}

// ---------- Gerakan pion ----------
async function loncatKe(pion, dari, ke, idxLangkah) {
  const a = dari.clone(), b = ke.clone();
  suara.loncat(idxLangkah);
  await tween(260, k => {
    pion.position.lerpVectors(a, b, k);
    pion.position.y = a.y + (b.y - a.y) * k + Math.sin(k * Math.PI) * 0.45;
  });
  pion.position.copy(b);
}

async function naikTangga(pl) {
  const { a, b } = dataTangga[pl.pos];
  const tujuan = TANGGA[pl.pos];
  pesan('Yeay! Naik tangga! 🪜✨');
  suara.tangga();
  const pion = pl.pion;
  const off = OFFSET[pl.warnaIdx];
  await tween(1300, k => {
    const e = easeOut(k);
    pion.position.lerpVectors(a, b, e).add(off);
    pion.position.y = a.y + (b.y - a.y) * e + Math.sin(e * Math.PI * 4) * 0.08 + 0.1;
  });
  pl.pos = tujuan;
  const akhir = posisiPion(pl.warnaIdx, tujuan);
  await tween(250, k => { pion.position.lerpVectors(b.clone().add(off), akhir, easeOut(k)); });
}

async function turunUlar(pl) {
  const { curve } = dataUlar[pl.pos];
  const tujuan = ULAR[pl.pos];
  pesan('Waduh, kena ular! 🐍 Meluncur turun...');
  suara.ular();
  const pion = pl.pion;
  const off = OFFSET[pl.warnaIdx];
  await tween(1400, k => {
    const p = curve.getPointAt(easeOut(k));
    pion.position.copy(p).add(off);
    pion.position.y = p.y + 0.12;
    pion.rotation.y += 0.15;
  });
  pion.rotation.y = 0;
  pl.pos = tujuan;
  const akhir = posisiPion(pl.warnaIdx, tujuan);
  await tween(250, k => { pion.position.lerp(akhir, k); });
  pion.position.copy(akhir);
}

async function jalankanGiliran() {
  if (state.sibuk || state.selesai) return;
  state.sibuk = true;
  btnKocok.disabled = true;
  pastikanAudio();

  const pl = state.pemain[state.giliran];
  const nilai = 1 + Math.floor(Math.random() * 6);
  await animasiDadu(nilai);
  pesan(`${pl.emoji} ${pl.nama} dapat ${nilai}!`, 1400);
  await tunggu(450);

  // melangkah satu per satu (lewat 100 = menang)
  const target = Math.min(pl.pos + nilai, 100);
  for (let n = pl.pos + 1; n <= target; n++) {
    const dari = posisiPion(pl.warnaIdx, n - 1 === 0 ? 0 : n - 1);
    const ke = posisiPion(pl.warnaIdx, n);
    await loncatKe(pl.pion, n === pl.pos + 1 ? pl.pion.position.clone() : dari, ke, n - pl.pos);
    pl.pos = n;
    gambarHUD();
  }
  await tunggu(200);

  // cek ular / tangga
  if (TANGGA[pl.pos]) { await naikTangga(pl); gambarHUD(); }
  else if (ULAR[pl.pos]) { await turunUlar(pl); gambarHUD(); }

  // cek menang
  if (pl.pos >= 100) {
    state.selesai = true;
    suara.menang();
    rayakan(pl);
    state.sibuk = false;
    return;
  }

  // dapat 6 = main lagi
  if (nilai === 6) {
    suara.enam();
    pesan(`Dapat 6! ${pl.emoji} ${pl.nama} kocok lagi! 🎉`);
  } else {
    state.giliran = (state.giliran + 1) % state.pemain.length;
    const berikut = state.pemain[state.giliran];
    pesan(`Giliran ${berikut.emoji} ${berikut.nama}!`);
  }
  gambarHUD();
  state.sibuk = false;
  btnKocok.disabled = false;
  cekGiliranCpu();
}

function cekGiliranCpu() {
  const pl = state.pemain[state.giliran];
  if (pl && pl.cpu && !state.selesai) {
    btnKocok.disabled = true;
    setTimeout(() => jalankanGiliran(), 900);
  } else {
    btnKocok.disabled = false;
  }
}

btnKocok.addEventListener('click', () => {
  const pl = state.pemain[state.giliran];
  if (!pl || pl.cpu) return;
  jalankanGiliran();
});

// ---------- Perayaan ----------
function rayakan(pl) {
  document.getElementById('namaMenang').textContent = `${pl.emoji} ${pl.nama} Menang!`;
  layarMenang.hidden = false;
  const emoji = ['🎉','⭐','🎊','🌈','🏆','✨'];
  for (let i = 0; i < 70; i++) {
    const s = document.createElement('span');
    s.className = 'konfeti';
    s.textContent = emoji[i % emoji.length];
    s.style.left = Math.random() * 100 + 'vw';
    s.style.animationDuration = (2.2 + Math.random() * 2.5) + 's';
    s.style.animationDelay = (Math.random() * 1.2) + 's';
    s.style.fontSize = (18 + Math.random() * 22) + 'px';
    document.body.appendChild(s);
    setTimeout(() => s.remove(), 6500);
  }
}

// ---------- Loop render ----------
function aturUkuran() {
  const w = window.innerWidth, h = window.innerHeight;
  renderer.setSize(w, h);
  kamera.aspect = w / h;
  kamera.updateProjectionMatrix();
}
window.addEventListener('resize', aturUkuran);
aturUkuran();

const jam = new THREE.Clock();
function loop() {
  requestAnimationFrame(loop);
  const t = jam.getElapsedTime();
  // kepala ular mengangguk pelan
  for (const u of kepalaUlarList) u.kepala.position.y = u.dasarY + Math.sin(t * 2 + u.fase) * 0.03;
  // awan melayang
  awan.forEach((a, i) => { a.position.x += Math.sin(t * 0.2 + i) * 0.002; });
  // pion pemain aktif bergoyang kecil saat menunggu
  if (!state.sibuk && !state.selesai && state.pemain.length) {
    const aktif = state.pemain[state.giliran];
    aktif.pion.rotation.z = Math.sin(t * 4) * 0.06;
    state.pemain.forEach((p, i) => { if (i !== state.giliran) p.pion.rotation.z = 0; });
  }
  kontrol.update();
  renderer.render(scene, kamera);
}
loop();
