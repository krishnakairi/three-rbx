import * as THREE from "../index";

const scene = new THREE.Scene();

const camera = new THREE.PerspectiveCamera(70);
camera.position.set(0, 4, 12);
camera.lookAt(0, 0, 0);

// Lighting
const ambient = new THREE.AmbientLight(0x404060, 0.5);
const pointLight = new THREE.PointLight(0xffffff, 2, 40);
pointLight.position.set(6, 8, 6);
scene.add(ambient, pointLight);

// Parent Group + Child Meshes
const rig = new THREE.Group();

const cube = new THREE.Mesh(
	new THREE.BoxGeometry(2, 2, 2),
	new THREE.MeshStandardMaterial({ color: 0x00ff88, roughness: 0.3 }),
);

const orb = new THREE.Mesh(
	new THREE.SphereGeometry(0.75),
	new THREE.MeshBasicMaterial({ color: 0xff3366 }),
);
orb.position.set(3, 0, 0);

const pillar = new THREE.Mesh(
	new THREE.CylinderGeometry(0.5, 0.5, 4),
	new THREE.MeshStandardMaterial({ color: 0x88aaff, metalness: 0.8 }),
);
pillar.position.set(-4, 0, 0);

rig.add(cube, orb);
scene.add(rig, pillar);

const renderer = new THREE.WebGLRenderer();
renderer.setAnimationLoop((_time, dt) => {
	cube.rotation.x += dt * 1.2;
	cube.rotation.y += dt * 0.8;
	rig.rotation.y += dt * 0.6;

	renderer.render(scene, camera);
});