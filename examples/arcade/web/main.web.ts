import { THREE } from "@rbxts/three-rbx/web";
import { OBJLoader } from "three/examples/jsm/loaders/OBJLoader.js";
import { CannonPhysicsWorld } from "./CannonPhysics";
import { createSpritesheetTexture } from "./WebAssets";
import { startSpriteRunner2D } from "../src/shared/games/SpriteRunner2D";
import { startSpaceDefender3D } from "../src/shared/games/SpaceDefender3D";
import { GameHandle, RendererLike, ThreeAPI } from "../src/shared/games/GameTypes";

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
document.body.appendChild(renderer.domElement);

class WebTextureLoader {
	load(url: string): THREE.Texture {
		if (url.includes("runner_sheet")) {
			return createSpritesheetTexture();
		}
		return new THREE.TextureLoader().load(url);
	}
}

class StyledOBJLoader extends OBJLoader {
	override parse(text: string): THREE.Group {
		const group = super.parse(text);
		group.traverse((child) => {
			if (child instanceof THREE.Mesh) {
				child.material = new THREE.MeshStandardMaterial({
					color: 0x38bdf8,
					emissive: 0x0284c7,
					emissiveIntensity: 0.45,
					metalness: 0.7,
					roughness: 0.25,
					flatShading: true,
				});
			}
		});
		return group;
	}
}

const WebThreeAPI = {
	...THREE,
	TextureLoader: WebTextureLoader,
	OBJLoader: StyledOBJLoader,
	Float32BufferAttribute: class extends THREE.Float32BufferAttribute {
		constructor(arr: number[], itemSize: number) {
			super(new Float32Array(arr), itemSize);
		}
	},
} as unknown as ThreeAPI;

const pressedKeys = new Set<string>();
window.addEventListener("keydown", (e) => {
	if (e.code === "Space") e.preventDefault();
	pressedKeys.add(e.code);
});
window.addEventListener("keyup", (e) => pressedKeys.delete(e.code));

const statusEl = document.getElementById("status")!;
const hintEl = document.getElementById("hint")!;
const btn2d = document.getElementById("btn-2d")!;
const btn3d = document.getElementById("btn-3d")!;

const inputAdapter = {
	math: Math,
	isKeyDown: (key: "LEFT" | "RIGHT" | "UP" | "DOWN" | "SPACE") => {
		if (key === "LEFT") return pressedKeys.has("KeyA") || pressedKeys.has("ArrowLeft");
		if (key === "RIGHT") return pressedKeys.has("KeyD") || pressedKeys.has("ArrowRight");
		if (key === "UP") return pressedKeys.has("KeyW") || pressedKeys.has("ArrowUp");
		if (key === "DOWN") return pressedKeys.has("KeyS") || pressedKeys.has("ArrowDown");
		return pressedKeys.has("Space");
	},
	onHudUpdate: (text: string) => {
		statusEl.textContent = text;
	},
	getAspectRatio: () => window.innerWidth / Math.max(window.innerHeight, 1),
};

let activeGame: GameHandle | undefined;

function launch(mode: "2d" | "3d"): void {
	activeGame?.dispose();
	btn2d.classList.toggle("active", mode === "2d");
	btn3d.classList.toggle("active", mode === "3d");

	if (mode === "2d") {
		hintEl.textContent = "A/D or Left/Right: Move • Space: Jump • Running on Three.js OrthographicCamera + Sprite";
		activeGame = startSpriteRunner2D(WebThreeAPI, renderer as unknown as RendererLike, inputAdapter, "runner_sheet");
	} else {
		hintEl.textContent = "WASD/Arrows: Thrust • Space: Laser Raycast • Running on Three.js OBJLoader + cannon-es";
		const physicsWorld = new CannonPhysicsWorld(0);
		activeGame = startSpaceDefender3D(
			WebThreeAPI,
			renderer as unknown as RendererLike,
			physicsWorld,
			inputAdapter,
		);
	}
}

btn2d.addEventListener("click", () => launch("2d"));
btn3d.addEventListener("click", () => launch("3d"));

window.addEventListener("resize", () => {
	renderer.setSize(window.innerWidth, window.innerHeight);
	if (activeGame?.camera) {
		const aspect = window.innerWidth / Math.max(window.innerHeight, 1);
		if (activeGame.camera.top !== undefined && activeGame.camera.bottom !== undefined) {
			const halfH = activeGame.camera.top;
			activeGame.camera.left = -halfH * aspect;
			activeGame.camera.right = halfH * aspect;
		} else {
			activeGame.camera.aspect = aspect;
		}
		activeGame.camera.updateProjectionMatrix();
	}
});

const initial = new URLSearchParams(window.location.search).get("game") === "3d" ? "3d" : "2d";
launch(initial);