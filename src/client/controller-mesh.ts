import * as THREE from 'three';
import {mergeVertices} from 'three/addons/utils/BufferGeometryUtils.js';
import {TessellateModifier} from 'three/addons/modifiers/TessellateModifier.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';

function makeOutline() {
 const shape = new THREE.Shape();
 shape.moveTo(-2.28, 1.32);
 shape.bezierCurveTo(-1.36, 1.50, 1.36, 1.50, 2.28, 1.32);
 shape.bezierCurveTo(2.75, 1.19, 2.96, .16, 3.03, -.72);
 shape.bezierCurveTo(3.13, -1.73, 2.99, -2.17, 2.55, -2.23);
 shape.bezierCurveTo(2.04, -2.32, 1.72, -1.96, 1.60, -1.50);
 shape.bezierCurveTo(1.51, -1.13, 1.26, -1.10, .72, -1.10);
 shape.lineTo(-.72, -1.10);
 shape.bezierCurveTo(-1.26, -1.10, -1.51, -1.13, -1.60, -1.50);
 shape.bezierCurveTo(-1.72, -1.96, -2.04, -2.32, -2.55, -2.23);
 shape.bezierCurveTo(-2.99, -2.17, -3.13, -1.73, -3.03, -.72);
 shape.bezierCurveTo(-2.96, .16, -2.75, 1.19, -2.28, 1.32);
 shape.closePath();
 return shape;
}

const smooth = THREE.MathUtils.smoothstep;

function gripFalloff(x: number, y: number) {
 const dx = (Math.abs(x) - 2.36) / .60;
 const dy = (y + 1.32) / 1.39;
 return Math.exp(-(dx * dx + dy * dy));
}

function gripBend(x: number, y: number) {
 return -.64 * smooth(-y, .25, 2.19) * (.26 + .74 * smooth(Math.abs(x), .75, 1.85));
}

function roundedShell(shape: THREE.Shape, front: boolean, material: THREE.Material) {
 const segment = front
  ? {depth: .34, bevelSize: .17, bevelThickness: .22, origin: -.08}
  : {depth: .25, bevelSize: .174, bevelThickness: .23, origin: -.34};
 const extrusion = new THREE.ExtrudeGeometry(shape, {
  depth: segment.depth, bevelEnabled: true, bevelSize: segment.bevelSize,
  bevelThickness: segment.bevelThickness, bevelSegments: 14, curveSegments: 16,
 });
 // In the side elevation, the entire grip sweeps backward from the face.
 // Both halves bend together, while the back adds the palm swell.
 const surface = new TessellateModifier(.24, 10).modify(extrusion);
 const points = surface.getAttribute('position');
 for (let i = 0; i < points.count; i++) {
  const x = points.getX(i), y = points.getY(i), z = points.getZ(i);
  const depth = front ? 0 : (.15 + .43 * gripFalloff(x, y)) * smooth(-z, -.14, .23);
  const faceLift = front ? (.052 + .12 * gripFalloff(x, y)) * smooth(z, .05, .48) : 0;
  points.setZ(i, z + segment.origin - depth + faceLift + gripBend(x, y));
 }
 surface.deleteAttribute('uv');
 surface.deleteAttribute('normal');
 const geometry = mergeVertices(surface);
 geometry.computeVertexNormals();
 surface.dispose();
 if (extrusion !== surface) extrusion.dispose();
 return new THREE.Mesh(geometry, material);
}

export function makeController() {
 const model = new THREE.Group();
 const mint = new THREE.MeshStandardMaterial({color: 0xb2d7cf, roughness: .44});
 const back = new THREE.MeshStandardMaterial({color: 0xabcec5, roughness: .59});
 const dark = new THREE.MeshStandardMaterial({color: 0x161a1e, roughness: .47});
 const rubber = new THREE.MeshStandardMaterial({color: 0x24282b, roughness: .68});
 const lime = new THREE.MeshStandardMaterial({color: 0xc6ee1e, roughness: .35});
 const trim = new THREE.MeshStandardMaterial({color: 0x7c9288, roughness: .58});
 const cavity = new THREE.MeshStandardMaterial({color: 0x101615, roughness: .83});
 const metal = new THREE.MeshStandardMaterial({color: 0x53625f, roughness: .36, metalness: .45});
 const shell = makeOutline();
 model.add(roundedShell(shell, true, mint), roundedShell(shell, false, back));

 function add(geometry: THREE.BufferGeometry, material: THREE.Material, px: number, py: number, pz: number) {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(px, py, pz);
  model.add(mesh);
  return mesh;
 }
 function cylinder(radius: number, depth: number, px: number, py: number, pz: number, material: THREE.Material) {
  const mesh = add(new THREE.CylinderGeometry(radius, radius, depth, 40), material, px, py, pz);
  mesh.rotation.x = Math.PI / 2;
  return mesh;
 }
 function rounded(width: number, height: number, depth: number, radius: number, material: THREE.Material, px: number, py: number, pz: number) {
  return add(new RoundedBoxGeometry(width, height, depth, 5, radius), material, px, py, pz);
 }
 function legend(str: string, px: number, py: number, pz: number, size: number) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#d9dedc';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '66px Arial';
  ctx.fillText(str, 64, 66);
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  add(new THREE.PlaneGeometry(size, size), new THREE.MeshBasicMaterial({map, transparent: true, depthWrite: false}), px, py, pz);
 }

 for (const [letter, x, y] of [['Y', 2.01, .91], ['X', 1.55, .48], ['B', 2.45, .46], ['A', 2.01, .01]] as const) {
  cylinder(.205, .13, x, y, .578, dark);
  legend(letter, x, y, .648, .28);
 }
 rounded(1.02, .32, .15, .072, dark, -1.92, .51, .581);
 rounded(.32, 1.02, .14, .072, dark, -1.92, .51, .588);
 for (const x of [-1.12, 1.12]) {
  cylinder(.52, .029, x, -.39, .501, trim);
  cylinder(.47, .06, x, -.39, .533, lime);
  cylinder(.178, .24, x, -.39, .669, lime);
  const thumb = add(new THREE.SphereGeometry(1, 40, 20), rubber, x, -.39, .815);
  thumb.scale.set(.43, .43, .115);
  add(new THREE.TorusGeometry(.38, .028, 10, 54), dark, x, -.39, .862);
 }
 cylinder(.2, .05, 0, -.45, .51, mint);
 for (const [x, y, s] of [[-.78, 1.02, '•••'], [.78, 1.02, '≡'], [-.49, .53, '•'], [.49, .53, '⌗']] as const) {
  cylinder(.122, .075, x, y, .537, dark);
  legend(s, x, y, .579, .178);
 }

 // Each rear trigger has a separate shoulder cap and a curved, tapered paddle.
 for (const side of [-1, 1]) {
  const shoulder = new THREE.Group();
  shoulder.position.set(side * 2.02, 1.37, .04);
  shoulder.rotation.set(.13, side * .11, side * -.19);
  model.add(shoulder);

  const bumper = new THREE.Mesh(new RoundedBoxGeometry(1.19, .37, .36, 6, .09), dark);
  bumper.position.set(0, .060, -.105);
  shoulder.add(bumper);

  const paddle = new THREE.Shape();
  paddle.moveTo(-.537, -.292);
  paddle.quadraticCurveTo(0, -.26, .537, -.292);
  paddle.bezierCurveTo(.56, -.49, .50, -.88, .30, -.98);
  paddle.bezierCurveTo(.16, -1.07, -.17, -1.07, -.30, -.98);
  paddle.bezierCurveTo(-.50, -.88, -.56, -.49, -.537, -.292);
  paddle.closePath();
  const triggerGeometry = new THREE.ExtrudeGeometry(paddle, {
   depth: .19, bevelEnabled: true, bevelSegments: 8, bevelThickness: .078,
   bevelSize: .075, curveSegments: 14,
  });
  triggerGeometry.deleteAttribute('uv');
  triggerGeometry.deleteAttribute('normal');
  const smoothTrigger = mergeVertices(triggerGeometry);
  smoothTrigger.computeVertexNormals();
  triggerGeometry.dispose();
  const trigger = new THREE.Mesh(smoothTrigger, dark);
  trigger.rotation.x = Math.PI / 2;
  trigger.position.set(0, .147, -.05);
  shoulder.add(trigger);
 }

 // Top USB-C opening and the small round socket on the inner lower lip.
 rounded(.425, .093, .193, .045, metal, 0, 1.615, -.104);
 rounded(.333, .045, .122, .022, cavity, 0, 1.667, -.104);
 rounded(.235, .017, .037, .008, metal, 0, 1.693, -.104);
 add(new THREE.CylinderGeometry(.105, .105, .048, 32), cavity, 0, -1.292, -.043);
 rounded(1.16, .26, .033, .015, trim, 0, -.05, -.725);
 rounded(1.12, .22, .035, .015, back, 0, -.05, -.741);
 cylinder(.035, .022, 0, -.35, -.72, cavity);

 // Center the complete geometry, so the silhouette stays centered as it rotates.
 const bounds = new THREE.Box3().setFromObject(model);
 const center = bounds.getCenter(new THREE.Vector3());
 model.position.sub(center);
 return model;
}
