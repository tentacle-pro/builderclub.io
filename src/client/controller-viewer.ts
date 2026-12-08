import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {makeController} from './controller-mesh';

export type Angle = 'front' | 'side' | 'back';

export function mountControllerViewer(host: HTMLDivElement, onPause: () => void) {
 const renderer = new THREE.WebGLRenderer({antialias: true, alpha: true});
 renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
 renderer.setClearColor(0xffffff, 0);
 renderer.toneMapping = THREE.ACESFilmicToneMapping;
 renderer.toneMappingExposure = .95;
 host.appendChild(renderer.domElement);

 const scene = new THREE.Scene();
 const camera = new THREE.PerspectiveCamera(34, 1, .1, 100);
 const pmrem = new THREE.PMREMGenerator(renderer);
 const room = new RoomEnvironment();
 const environment = pmrem.fromScene(room, .05);
 scene.environment = environment.texture;
 scene.environmentIntensity = .60;
 scene.add(new THREE.HemisphereLight(0xffffff, 0x94aaa8, 1.05));

 const key = new THREE.DirectionalLight(0xfff8e9, 2.15);
 key.position.set(-4, 8, 6);
 scene.add(key);
 const rim = new THREE.DirectionalLight(0xd1f3ff, 1.45);
 rim.position.set(5, 3, -6);
 scene.add(rim);

 const turntable = new THREE.Group();
 const model = makeController();
 turntable.add(model);
 turntable.rotation.y = -.22;
 model.rotation.set(-.10, 0, -.075);
 model.position.applyEuler(model.rotation);
 scene.add(turntable);

 // Use a soft contact shadow so the silhouette stays legible from the back.
 const shadowCanvas = document.createElement('canvas');
 shadowCanvas.width = shadowCanvas.height = 128;
 const ctx = shadowCanvas.getContext('2d')!;
 const gradient = ctx.createRadialGradient(64, 64, 4, 64, 64, 64);
 gradient.addColorStop(0, '#42645b48');
 gradient.addColorStop(.55, '#42645b16');
 gradient.addColorStop(1, '#42645b00');
 ctx.fillStyle = gradient;
 ctx.fillRect(0, 0, 128, 128);
 const shadow = new THREE.Mesh(new THREE.PlaneGeometry(7, 4), new THREE.MeshBasicMaterial({
  map: new THREE.CanvasTexture(shadowCanvas), transparent: true, depthWrite: false,
 }));
 shadow.rotation.x = -Math.PI / 2;
 shadow.position.set(0, -2.05, 0);
 scene.add(shadow);

 const controls = new OrbitControls(camera, renderer.domElement);
 controls.enablePan = false;
 controls.enableZoom = false;
 controls.enableDamping = true;
 controls.minPolarAngle = .48;
 controls.maxPolarAngle = 2.05;
 controls.target.set(0, -.06, 0);
 const startDirection = new THREE.Vector3(.13, .33, 1).normalize();
 let distance = 12;
 let animate = !matchMedia('(prefers-reduced-motion: reduce)').matches;
 let visible = true;
 let raf = 0;
 let last = performance.now();
 const circle = 2 * Math.PI;
 const angles: Record<Angle, number> = {front: -.22, side: -Math.PI / 2, back: Math.PI};
 camera.position.copy(startDirection).multiplyScalar(distance).add(controls.target);
 controls.update();

 function pause() {
  if (!animate) return;
  animate = false;
  onPause();
 }
 function showAngle(angle: Angle) {
  pause();
  controls.enableDamping = false;
  controls.update();
  camera.position.copy(startDirection).multiplyScalar(distance).add(controls.target);
  turntable.rotation.y = angles[angle];
  controls.update();
  controls.enableDamping = true;
 }
 function resize() {
  const width = host.clientWidth, height = host.clientHeight;
  if (!width || !height) return;
  renderer.setSize(width, height);
  camera.aspect = width / height;
  distance = Math.max(12.3, 12.4 / camera.aspect);
  camera.position.sub(controls.target).setLength(distance).add(controls.target);
  camera.updateProjectionMatrix();
  controls.update();
 }

 controls.addEventListener('start', pause);
 const sizeObserver = new ResizeObserver(resize);
 sizeObserver.observe(host);
 resize();
 const visibilityObserver = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; });
 visibilityObserver.observe(host);

 function render(time: number) {
  raf = requestAnimationFrame(render);
  const delta = Math.min((time - last) / 1000, .05);
  last = time;
  if (!visible || document.hidden || host.style.visibility === 'hidden') return;
  if (animate) turntable.rotation.y = (turntable.rotation.y + delta * circle / 11) % circle;
  controls.update();
  renderer.render(scene, camera);
 }
 raf = requestAnimationFrame(render);

 return {
  isPlaying: () => animate,
  setPlaying: (playing: boolean) => { animate = playing; },
  showAngle,
  dispose: () => {
   cancelAnimationFrame(raf);
   sizeObserver.disconnect();
   visibilityObserver.disconnect();
   controls.dispose();
   const geometries = new Set<THREE.BufferGeometry>();
   const materials = new Set<THREE.Material>();
   scene.traverse(node => {
    if (!(node instanceof THREE.Mesh)) return;
    geometries.add(node.geometry);
    for (const material of [node.material].flat() as THREE.Material[]) materials.add(material);
   });
   geometries.forEach(geometry => geometry.dispose());
   materials.forEach(material => {
    if ('map' in material && material.map instanceof THREE.Texture) material.map.dispose();
    material.dispose();
   });
   environment.dispose();
   room.dispose();
   pmrem.dispose();
   renderer.dispose();
   renderer.domElement.remove();
  },
 };
}
