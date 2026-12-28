import * as THREE from 'three';
import './style-loader.js';

// THE LAST BELL — playable vertical slice.
// Controls: WASD / arrows, mouse look, E interact, F flashlight, Shift run, Esc pause.
// Mobile: left virtual stick to move, drag right side to look, on-screen buttons.

const STRINGS = {
  en: {
    eyebrow: 'A PSYCHOLOGICAL HORROR EXPERIENCE',
    titleMenu: 'TITLE MENU', loadGame: 'LOAD GAME', options: 'OPTIONS', credits: 'CREDITS', quit: 'QUIT',
    menuDescription: 'Start a new game.', select: 'SELECT', back: 'BACK', backButton: 'BACK',
    loadUnavailable: 'No save data found. Start a new game to enter the school.',
    creditsCopy: 'An independent psychological horror project.\nCreated with Three.js.',
    quitCopy: 'Close this browser tab to leave the game.',
    optionsCopy: 'Audio and display settings', musicLabel: 'MUSIC VOLUME', lookLabel: 'LOOK SENSITIVITY',
    tagline: 'The school should have been empty.',
    newGame: 'NEW GAME', menuNote: 'Headphones recommended · Use a quiet, dark room',
    objectiveLabel: 'OBJECTIVE', batteryLabel: 'FLASHLIGHT',
    objective: 'Find the office key.', controlsHint: 'WASD move · E interact · F flashlight · Shift run · Esc pause',
    paused: 'PAUSED', resume: 'RESUME', restart: 'RESTART', endingEyebrow: 'THE LAST BELL',
    playAgain: 'PLAY AGAIN', keyFound: 'A cold key. The principal’s office might be open now.',
    doorLocked: 'Locked. Find the old brass key.',
    note: '“If the bell rings after dark, do not answer.”',
    bell: 'The bell rings from somewhere beneath the school.',
    whisper: '...Raka...',
    monster: 'DON’T LOOK BACK.',
    endingTitle: 'THE DOOR IS OPEN',
    endingCopy: 'You step into the rain. Behind you, the school bell rings one last time. You do not turn around.',
    interact: 'Press E to interact'
  },
  id: {
    eyebrow: 'PENGALAMAN HOROR PSIKOLOGIS',
    titleMenu: 'MENU UTAMA', loadGame: 'LANJUTKAN', options: 'PENGATURAN', credits: 'KREDIT', quit: 'KELUAR',
    menuDescription: 'Mulai permainan baru.', select: 'PILIH', back: 'KEMBALI', backButton: 'KEMBALI',
    loadUnavailable: 'Belum ada data penyimpanan. Mulai permainan baru untuk masuk ke sekolah.',
    creditsCopy: 'Proyek horror psikologis independen.\nDibuat menggunakan Three.js.',
    quitCopy: 'Tutup tab browser ini untuk keluar dari game.',
    optionsCopy: 'Pengaturan audio dan tampilan', musicLabel: 'VOLUME MUSIK', lookLabel: 'SENSITIVITAS KAMERA',
    tagline: 'Sekolah ini seharusnya sudah kosong.',
    newGame: 'MULAI GAME', menuNote: 'Disarankan memakai headphone · Mainkan di ruangan gelap',
    objectiveLabel: 'TUJUAN', batteryLabel: 'SENTER',
    objective: 'Temukan kunci ruang kepala sekolah.', controlsHint: 'WASD bergerak · E interaksi · F senter · Shift lari · Esc jeda',
    paused: 'DIJEDA', resume: 'LANJUTKAN', restart: 'ULANGI', endingEyebrow: 'THE LAST BELL',
    playAgain: 'MAIN LAGI', keyFound: 'Kunci dingin. Mungkin sekarang ruang kepala sekolah bisa dibuka.',
    doorLocked: 'Terkunci. Cari kunci kuningan lama.',
    note: '“Jika bel berbunyi setelah gelap, jangan menjawab.”',
    bell: 'Bel berbunyi dari suatu tempat di bawah sekolah.',
    whisper: '...Raka...',
    monster: 'JANGAN MENENGOK.',
    endingTitle: 'PINTU TERBUKA',
    endingCopy: 'Kamu melangkah ke tengah hujan. Di belakangmu, bel sekolah berbunyi untuk terakhir kalinya. Kamu tidak menoleh.',
    interact: 'Tekan E untuk berinteraksi'
  }
};

let lang = 'id';
const t = (key) => STRINGS[lang][key] ?? key;
const $ = (id) => document.getElementById(id);
const menu = $('menu'), hud = $('hud'), pauseScreen = $('pause'), endingScreen = $('ending');
let running = false, paused = false, gameEnded = false;
let hasKey = false, noteRead = false, flashlightOn = true, battery = 100;
let messageTimer = 0, scareTriggered = false, bellTriggered = false;
let moveForward = 0, moveSide = 0, isSprinting = false, mobileSprinting = false;
const keys = {};
const clock = new THREE.Clock();

function applyLanguage() {
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.dataset.i18n;
    if (STRINGS[lang][key]) el.textContent = STRINGS[lang][key];
  });
  $('objectiveText').textContent = t('objective');
  $('languageBtn').textContent = lang === 'id' ? 'ID / EN' : 'EN / ID';
  $('pauseLanguageBtn').textContent = $('languageBtn').textContent;
  const active = document.querySelector('.menu-item.selected');
  if (active) updateMenuDescription(active.id);
}
function toggleLanguage() { lang = lang === 'id' ? 'en' : 'id'; applyLanguage(); }
$('languageBtn').addEventListener('click', toggleLanguage);
$('pauseLanguageBtn').addEventListener('click', toggleLanguage);

const menuItems = [...document.querySelectorAll('.menu-item')];
const menuDescriptions = {
  startBtn: 'menuDescription', loadBtn: 'loadUnavailable',
  optionsBtn: 'optionsCopy', creditsBtn: 'creditsCopy', quitBtn: 'quitCopy'
};
function updateMenuDescription(id) {
  const key = menuDescriptions[id] || 'menuDescription';
  $('menuDescription').textContent = t(key);
}
menuItems.forEach((item, index) => {
  item.addEventListener('mouseenter', () => selectMenuItem(item));
  item.addEventListener('focus', () => selectMenuItem(item));
  item.addEventListener('click', () => {
    selectMenuItem(item);
    if (item.id === 'startBtn') startGame();
    else if (item.id === 'loadBtn') openMenuModal('load');
    else if (item.id === 'optionsBtn') openMenuModal('options');
    else if (item.id === 'creditsBtn') openMenuModal('credits');
    else if (item.id === 'quitBtn') openMenuModal('quit');
  });
});
function selectMenuItem(item) {
  menuItems.forEach(el => el.classList.toggle('selected', el === item));
  updateMenuDescription(item.id);
}
function openMenuModal(type) {
  const modal = $('menuModal'), title = $('modalTitle'), body = $('modalBody');
  title.textContent = type === 'load' ? t('loadGame') : type === 'options' ? t('options') : type === 'credits' ? t('credits') : t('quit');
  body.innerHTML = '';
  if (type === 'options') {
    body.innerHTML = `<label>${t('musicLabel')} <input id="musicVolume" type="range" min="0" max="100" value="55"></label><label>${t('lookLabel')} <input id="lookSensitivity" type="range" min="50" max="150" value="100"></label>`;
    $('musicVolume').addEventListener('input', e => setMusicVolume(Number(e.target.value) / 100));
    $('lookSensitivity').addEventListener('input', e => lookSensitivity = Number(e.target.value) / 100);
  } else {
    const copy = document.createElement('p');
    copy.textContent = type === 'load' ? t('loadUnavailable') : type === 'credits' ? t('creditsCopy') : t('quitCopy');
    body.appendChild(copy);
  }
  modal.classList.remove('hidden');
}
$('loadBtn').addEventListener('click', () => openMenuModal('load'));
$('optionsBtn').addEventListener('click', () => openMenuModal('options'));
$('creditsBtn').addEventListener('click', () => openMenuModal('credits'));
$('quitBtn').addEventListener('click', () => openMenuModal('quit'));
$('modalClose').addEventListener('click', () => $('menuModal').classList.add('hidden'));
let lookSensitivity = 1;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x080d0d);
scene.fog = new THREE.FogExp2(0x101716, 0.035);
const camera = new THREE.PerspectiveCamera(74, innerWidth / innerHeight, 0.08, 90);
camera.position.set(0, 1.68, 7);
const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.0;
$('game').appendChild(renderer.domElement);

const hemi = new THREE.HemisphereLight(0x9aa89c, 0x171b19, 0.48);
scene.add(hemi);
const moon = new THREE.DirectionalLight(0x9eabb0, 1.0);
moon.position.set(-6, 9, 5); moon.castShadow = true; moon.shadow.mapSize.set(1024,1024);
scene.add(moon);

const flashlight = new THREE.SpotLight(0xe2ebd6, 34, 17, Math.PI / 7, 0.55, 1.5);
flashlight.position.set(0, 0, 0);
flashlight.target.position.set(0, 0, -1);
camera.add(flashlight); camera.add(flashlight.target); scene.add(camera);

const mat = (color, roughness=0.9, metalness=0) => new THREE.MeshStandardMaterial({ color, roughness, metalness });
const wallMat = mat(0x3d4640), floorMat = mat(0x343a36), ceilingMat = mat(0x252c28);
const woodMat = mat(0x4a3a2c), deskMat = mat(0x514333), blackMat = mat(0x111514);
const dirtyWhite = mat(0x777b6d), chalkMat = mat(0xc5c8b7);
const objects = [];
const colliders = [];
const interactables = [];
const tempVec = new THREE.Vector3();

function box(name, x,y,z, sx,sy,sz, material, options={}) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(sx,sy,sz), material);
  mesh.name = name; mesh.position.set(x,y,z); mesh.castShadow = options.castShadow ?? true;
  mesh.receiveShadow = true; scene.add(mesh);
  if (options.collider) colliders.push({x,z,hx:sx/2,hz:sz/2});
  if (options.interact) interactables.push({mesh, ...options.interact});
  return mesh;
}
function addLight(x,y,z,color=0xbac9ad,intensity=2.0, distance=8) {
  const l = new THREE.PointLight(color,intensity,distance,2); l.position.set(x,y,z); scene.add(l); return l;
}

// School corridor: 28m long, classrooms on either side.
box('floor',0,-0.15,-5,12,.3,34,floorMat);
box('ceiling',0,3.5,-5,12,.25,34,ceilingMat);
box('left wall',-6,1.7,-5,.3,3.4,34,wallMat,{collider:true});
box('right wall',6,1.7,-5,.3,3.4,34,wallMat,{collider:true});
box('back wall',0,1.7,12,12,3.4,.3,wallMat,{collider:true});
box('far wall',0,1.7,-22,12,3.4,.3,wallMat,{collider:true});

// Classroom partitions, door openings and wall sections.
for (const z of [-1,-8,-15]) {
  box('partition left',-3.2,1.65,z,5.6,3.3,.22,wallMat,{collider:true});
  box('partition right',3.2,1.65,z,5.6,3.3,.22,wallMat,{collider:true});
  // classroom door frames
  box('door left',-0.95,1.15,z,.12,2.3,.18,woodMat);
  box('door right',0.95,1.15,z,.12,2.3,.18,woodMat);
  box('lintel',0,2.35,z,2,.2,.18,woodMat);
}
for (let z=-3; z>-20; z-=4) {
  const lamp = box('flickering tube',0,3.31,z,2.2,.06,.12,mat(0x9aa38d,.5));
  const light = addLight(0,3.0,z,0xc5d0b8,1.3,8);
  objects.push({lamp,light,phase:Math.random()*10});
}
// windows and desks
for (let z=-2; z>-20; z-=4) {
  box('window glass',-5.82,2.0,z,0.05,1.35,2.1, new THREE.MeshStandardMaterial({color:0x263c42,transparent:true,opacity:.25,roughness:.2}));
  box('window sill',-5.65,1.28,z,.35,.12,2.2,dirtyWhite);
  box('desk top',2.8,.78,z,1.5,.12,.85,deskMat);
  box('desk leg',2.2,.38,z,.09,.75,.09,blackMat);
  box('desk leg',3.4,.38,z,.09,.75,.09,blackMat);
  box('chair seat',4.2,.48,z+.5,.65,.12,.65,woodMat);
  box('chair back',4.2,.95,z+.8,.65,.85,.12,woodMat);
}
box('blackboard',-5.78,1.9,-9,.05,1.4,3.2,mat(0x17221e));
box('teacher desk',-4.4,.8,-9,1.6,.15,.9,woodMat);
box('exit door',0,1.4,11.75,2.2,2.8,.18,woodMat);
box('door handle',.72,1.35,11.62,.08,.12,.08,mat(0xb59b61,.35,.7));

// Principal office door at corridor end.
const officeDoor = box('office door',0,1.35,-21.78,2.1,2.7,.18,woodMat);
box('office handle',.72,1.35,-21.65,.08,.12,.08,mat(0xb59b61,.35,.7));

// A little room beyond the door, visible through the end opening.
box('office floor',0,-.12,-25,5,.24,6,floorMat);
box('office back',0,1.5,-28,5,3,.2,wallMat);
box('office desk',0,.8,-25.6,2.5,.15,1.0,deskMat);
box('office chair',0,.6,-26.7,.65,1.2,.65,woodMat);

// Collectible key on a desk.
const keyMesh = new THREE.Mesh(new THREE.TorusGeometry(.13,.025,8,20),mat(0xc6a65e,.3,.8));
keyMesh.position.set(-4.2,1.0,-9); keyMesh.rotation.y=Math.PI/2; scene.add(keyMesh);
const keyStem = box('key stem',-4.2,1.0,-9.2,.045,.045,.28,mat(0xc6a65e,.3,.8));
interactables.push({mesh:keyMesh, radius:2.1, action:()=> {
  if (!hasKey) { hasKey=true; keyMesh.visible=false; keyStem.visible=false; showMessage(t('keyFound')); $('objectiveText').textContent=lang==='id'?'Buka ruang kepala sekolah.':'Unlock the principal’s office.'; }
}});

// Note near blackboard.
const noteMesh = box('old note',-5.5,1.2,-9,.25,.02,.35,dirtyWhite);
interactables.push({mesh:noteMesh,radius:2.2,action:()=>{noteRead=true;showMessage(t('note'));}});

// Dust particles, low-cost.
const dustGeo = new THREE.BufferGeometry();
const dustPositions = new Float32Array(260*3);
for(let i=0;i<260;i++){dustPositions[i*3]=(Math.random()-.5)*11;dustPositions[i*3+1]=Math.random()*3;dustPositions[i*3+2]=-Math.random()*30+8;}
dustGeo.setAttribute('position',new THREE.BufferAttribute(dustPositions,3));
const dust = new THREE.Points(dustGeo,new THREE.PointsMaterial({color:0xb5b9a8,size:.025,transparent:true,opacity:.32}));
scene.add(dust);

// Ghost figure: silhouette, deliberately simple for performance.
const ghost = new THREE.Group();
const ghostMat = new THREE.MeshStandardMaterial({color:0x111515,roughness:1});
const ghostBody = new THREE.Mesh(new THREE.CapsuleGeometry(.28,.95,4,8),ghostMat);
ghostBody.position.y=1.0; ghost.add(ghostBody);
const ghostHead = new THREE.Mesh(new THREE.SphereGeometry(.28,12,10),mat(0xaaa99a));
ghostHead.position.y=1.85; ghost.add(ghostHead);
const hair = new THREE.Mesh(new THREE.SphereGeometry(.31,12,10),blackMat);
hair.scale.set(1.05,1.25,.95); hair.position.set(0,1.93,-.02); ghost.add(hair);
ghost.position.set(0,0,-17.5); ghost.visible=false; scene.add(ghost);
const ghostLight = addLight(0,1.5,-17.5,0x83938a,.6,3);

// Collision movement and camera look.
let yaw=0, pitch=0;
const player = {pos:camera.position, radius:.35};
function collides(x,z) {
  // Main building boundaries and office wall bounds.
  if (x < -5.55 || x > 5.55 || z < -21.4 || z > 11.4) return true;
  for(const c of colliders) if(Math.abs(x-c.x)<c.hx+.35 && Math.abs(z-c.z)<c.hz+.35) return true;
  return false;
}
function setLook(dx,dy) {
  yaw -= dx * .0022 * lookSensitivity; pitch -= dy * .0022 * lookSensitivity;
  pitch = THREE.MathUtils.clamp(pitch,-1.25,1.25);
  camera.rotation.order='YXZ'; camera.rotation.y=yaw; camera.rotation.x=pitch;
}
renderer.domElement.addEventListener('click',()=>{if(running&&!paused&&!isTouchDevice()) renderer.domElement.requestPointerLock?.();});
document.addEventListener('mousemove',e=>{if(document.pointerLockElement===renderer.domElement&&running&&!paused)setLook(e.movementX,e.movementY);});
document.addEventListener('keydown',e=>{
  keys[e.code]=true;
  if(e.code==='Escape'&&running&&!gameEnded) setPaused(!paused);
  if(e.code==='KeyE'&&running&&!paused) interact();
  if(e.code==='KeyF'&&running&&!paused) toggleFlashlight();
});
document.addEventListener('keyup',e=>keys[e.code]=false);
function isTouchDevice(){return matchMedia('(pointer: coarse)').matches;}
function toggleFlashlight(){flashlightOn=!flashlightOn;flashlight.visible=flashlightOn&&battery>0;}
function showMessage(text,duration=3.2){$('message').textContent=text;$('message').classList.add('show');messageTimer=duration;}
function setPaused(value){paused=value;pauseScreen.classList.toggle('hidden',!value);if(value&&document.pointerLockElement)document.exitPointerLock();}

function interact() {
  const origin=camera.position.clone();
  const dir=new THREE.Vector3();camera.getWorldDirection(dir);
  let best=null,bestD=3.0;
  for(const item of interactables){
    if(!item.mesh.visible)continue;
    const p=item.mesh.getWorldPosition(new THREE.Vector3());
    const d=p.distanceTo(origin);
    if(d>item.radius||d>bestD)continue;
    const to=p.sub(origin).normalize();
    if(to.dot(dir)>.45){best=item;bestD=d;}
  }
  if(best){best.action();return;}
  const doorPos=officeDoor.position.clone();
  if(camera.position.distanceTo(doorPos)<3.2){
    if(hasKey){finishGame();}else showMessage(t('doorLocked'));
  }
}
function finishGame(){
  gameEnded=true;running=false;endingScreen.classList.remove('hidden');
  $('endingTitle').textContent=t('endingTitle');$('endingCopy').textContent=t('endingCopy');
  if(document.pointerLockElement)document.exitPointerLock();
}
function updatePrompt(){
  let found=false;const dir=new THREE.Vector3();camera.getWorldDirection(dir);
  for(const item of interactables){
    if(!item.mesh.visible)continue;
    const p=item.mesh.getWorldPosition(new THREE.Vector3());
    const v=p.clone().sub(camera.position);const d=v.length();
    if(d<item.radius&&v.normalize().dot(dir)>.45){found=true;break;}
  }
  if(camera.position.distanceTo(officeDoor.position)<3.2)found=true;
  $('prompt').textContent=found?t('interact'):'';
}

function triggerHorrorEvents(elapsed){
  if(!bellTriggered&&elapsed>22){bellTriggered=true;showMessage(t('bell'),4);playBell();}
  if(!scareTriggered&&elapsed>38){
    scareTriggered=true;ghost.visible=true;ghost.position.set(0,0,-17.5);
    playSting();showMessage(t('whisper'),2.5);
    setTimeout(()=>{ghost.visible=false;},1900);
  }
}
let audioCtx=null;
function audio() {if(!audioCtx){const AC=window.AudioContext||window.webkitAudioContext;if(AC)audioCtx=new AC();}if(audioCtx?.state==='suspended')audioCtx.resume();return audioCtx;}
let musicNodes = [], musicMaster = null, musicStarted = false, musicVolume = 0.55;
function setMusicVolume(value) {
  musicVolume = value;
  if (musicMaster && audioCtx) musicMaster.gain.setTargetAtTime(value * 0.075, audioCtx.currentTime, 0.15);
}
function startMenuMusic() {
  const ctx = audio(); if (!ctx || musicStarted) return;
  musicStarted = true;
  musicMaster = ctx.createGain(); musicMaster.gain.value = 0;
  musicMaster.connect(ctx.destination);
  musicMaster.gain.setTargetAtTime(musicVolume * 0.075, ctx.currentTime, 2.2);
  // Original synthesized low strings / choir-like pad; no third-party recording.
  const layers = [
    {f:55, type:'sawtooth', detune:-7, gain:.20},
    {f:82.41, type:'triangle', detune:5, gain:.16},
    {f:110, type:'sine', detune:-3, gain:.12},
    {f:164.81, type:'triangle', detune:8, gain:.055}
  ];
  for (const layer of layers) {
    const osc = ctx.createOscillator(), gain = ctx.createGain(), filter = ctx.createBiquadFilter();
    osc.type = layer.type; osc.frequency.value = layer.f; osc.detune.value = layer.detune;
    filter.type = 'lowpass'; filter.frequency.value = 430;
    gain.gain.value = layer.gain;
    osc.connect(filter); filter.connect(gain); gain.connect(musicMaster);
    osc.start(); musicNodes.push(osc, gain, filter);
  }
  // Slow, restrained high note creates a distant orchestral tension.
  const high = ctx.createOscillator(), highGain = ctx.createGain();
  high.type = 'sine'; high.frequency.value = 329.63; highGain.gain.value = .018;
  high.connect(highGain); highGain.connect(musicMaster); high.start();
  musicNodes.push(high, highGain);
}
function stopMenuMusic() {
  if (!musicMaster || !audioCtx) return;
  musicMaster.gain.setTargetAtTime(0, audioCtx.currentTime, .8);
}
function playTone(freq,dur,type='sine',gain=.08){
  const ctx=audio();if(!ctx)return;const osc=ctx.createOscillator(),g=ctx.createGain();
  osc.type=type;osc.frequency.value=freq;g.gain.setValueAtTime(gain,ctx.currentTime);
  g.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+dur);
  osc.connect(g);g.connect(ctx.destination);osc.start();osc.stop(ctx.currentTime+dur);
}
function playBell(){playTone(190,2.5,'sine',.12);setTimeout(()=>playTone(142,3,'sine',.08),450);}
function playSting(){playTone(72,.8,'sawtooth',.18);setTimeout(()=>playTone(880,.18,'square',.04),130);}
function startGame(){
  audio(); startMenuMusic();running=true;paused=false;gameEnded=false;hasKey=false;noteRead=false;flashlightOn=true;battery=100;
  bellTriggered=false;scareTriggered=false;elapsedGame=0;
  keyMesh.visible=true;keyStem.visible=true;ghost.visible=false;
  camera.position.set(0,1.68,7);yaw=0;pitch=0;camera.rotation.set(0,0,0);
  menu.classList.add('hidden');pauseScreen.classList.add('hidden');endingScreen.classList.add('hidden');hud.classList.remove('hidden');
  flashlight.visible=true;showMessage(lang==='id'?'Cari jalan menuju ruang kepala sekolah.':'Find your way to the principal’s office.',4);
}
// startBtn is wired through the menu navigation above.
$('resumeBtn').addEventListener('click',()=>setPaused(false));
$('restartBtn').addEventListener('click',startGame);
$('playAgainBtn').addEventListener('click',()=>{endingScreen.classList.add('hidden');menu.classList.remove('hidden');hud.classList.add('hidden');});
let elapsedGame=0;

// Mobile virtual joystick + look pad.
const joystick=$('joystick'),stick=$('stick'),lookPad=$('lookPad');
let joyPointer=null,joyOrigin={x:0,y:0},lookPointer=null,lastLook={x:0,y:0};
joystick.addEventListener('pointerdown',e=>{joyPointer=e.pointerId;joystick.setPointerCapture(e.pointerId);const r=joystick.getBoundingClientRect();joyOrigin={x:r.left+r.width/2,y:r.top+r.height/2};});
joystick.addEventListener('pointermove',e=>{
  if(e.pointerId!==joyPointer)return;
  const dx=e.clientX-joyOrigin.x,dy=e.clientY-joyOrigin.y,len=Math.hypot(dx,dy),max=38,s=len>max?max/len:1;
  stick.style.transform=`translate(${dx*s}px,${dy*s}px)`;
  moveSide=(dx*s)/max;moveForward=-(dy*s)/max;
});
function releaseJoy(){joyPointer=null;moveSide=0;moveForward=0;stick.style.transform='';}
joystick.addEventListener('pointerup',releaseJoy);joystick.addEventListener('pointercancel',releaseJoy);
lookPad.addEventListener('pointerdown',e=>{lookPointer=e.pointerId;lastLook={x:e.clientX,y:e.clientY};lookPad.setPointerCapture(e.pointerId);});
lookPad.addEventListener('pointermove',e=>{if(e.pointerId!==lookPointer)return;setLook(e.clientX-lastLook.x,e.clientY-lastLook.y);lastLook={x:e.clientX,y:e.clientY};});
lookPad.addEventListener('pointerup',()=>lookPointer=null);lookPad.addEventListener('pointercancel',()=>lookPointer=null);
$('mobileFlash').addEventListener('click',toggleFlashlight);
$('mobileInteract').addEventListener('click',interact);
$('mobileRun').addEventListener('pointerdown',()=>mobileSprinting=true);
$('mobileRun').addEventListener('pointerup',()=>mobileSprinting=false);
$('mobileRun').addEventListener('pointercancel',()=>mobileSprinting=false);

// Desktop movement.
function readMovement(){
  let f=(keys.KeyW||keys.ArrowUp?1:0)-(keys.KeyS||keys.ArrowDown?1:0);
  let s=(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0);
  if(Math.abs(moveForward)+Math.abs(moveSide)>.05){f=moveForward;s=moveSide;}
  isSprinting=!!keys.ShiftLeft||!!keys.ShiftRight||mobileSprinting;
  return {f,s};
}
function update(dt){
  if(!running||paused||gameEnded)return;
  elapsedGame+=dt;
  const {f,s}=readMovement();
  const speed=isSprinting?4.0:2.25;
  const forward=new THREE.Vector3(Math.sin(yaw),0,-Math.cos(yaw));
  const right=new THREE.Vector3(Math.cos(yaw),0,Math.sin(yaw));
  const velocity=forward.multiplyScalar(f).add(right.multiplyScalar(s));
  if(velocity.lengthSq()>1)velocity.normalize();
  const nx=camera.position.x+velocity.x*speed*dt,nz=camera.position.z+velocity.z*speed*dt;
  if(!collides(nx,camera.position.z))camera.position.x=nx;
  if(!collides(camera.position.x,nz))camera.position.z=nz;
  camera.position.y=1.68+Math.sin(elapsedGame*(isSprinting?13:7))*(velocity.lengthSq()>.05?(isSprinting?.035:.012):0);
  if(flashlightOn&&battery>0){battery=Math.max(0,battery-dt*.65);if(battery===0)flashlight.visible=false;}
  $('batteryFill').style.width=`${battery}%`;$('batteryText').textContent=`${Math.ceil(battery)}%`;
  if(messageTimer>0){messageTimer-=dt;if(messageTimer<=0)$('message').classList.remove('show');}
  // Subtle flicker in corridor lights.
  for(const o of objects){const flicker=Math.sin(elapsedGame*8+o.phase)>.985?.12:1;o.light.intensity=1.3*flicker;}
  ghost.lookAt(camera.position.x,ghost.position.y,camera.position.z);
  triggerHorrorEvents(elapsedGame);
  updatePrompt();
  dust.rotation.y+=dt*.012;
}

function animate(){
  requestAnimationFrame(animate);
  const dt=Math.min(clock.getDelta(),.05);
  if (!running && !menu.classList.contains('hidden')) {
    const tm = performance.now() * 0.00018;
    camera.position.x = Math.sin(tm) * 0.12;
    camera.position.y = 1.68 + Math.sin(tm * 1.7) * 0.025;
    camera.rotation.y = Math.sin(tm * .7) * 0.018;
    camera.rotation.x = Math.sin(tm * 1.2) * 0.006;
  }
  update(dt);
  renderer.render(scene,camera);
}
animate();

window.addEventListener('resize',()=>{
  camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));renderer.setSize(innerWidth,innerHeight);
});
applyLanguage();
