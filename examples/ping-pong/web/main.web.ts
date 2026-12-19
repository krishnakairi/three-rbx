import { THREE } from "@rbxts/three-rbx/web";
import { startPingPongGame, type RendererLike, type ThreeAPI } from "../src/shared/game/PingPongGame";

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
document.body.appendChild(renderer.domElement);

const pressedKeys = new Set<string>();
let resetHandler: (() => void) | undefined;

window.addEventListener("keydown", (e) => {
	pressedKeys.add(e.code);
	if (e.code === "KeyR") {
		resetHandler?.();
	}
});

window.addEventListener("keyup", (e) => {
	pressedKeys.delete(e.code);
});

const scoreEl = document.getElementById("score");

const gameRenderer: RendererLike = {
	render(scene, camera) {
		if (!(scene instanceof THREE.Scene) || !(camera instanceof THREE.PerspectiveCamera)) {
			throw new TypeError("Ping Pong requires a Three.js scene and perspective camera");
		}
		renderer.render(scene, camera);
	},
	setAnimationLoop(callback) {
		renderer.setAnimationLoop(callback ?? null);
	},
};

const { camera } = startPingPongGame(THREE as unknown as ThreeAPI, gameRenderer, {
	math: Math,
	pi: Math.PI,
	isUpPressed: () => pressedKeys.has("KeyW") || pressedKeys.has("ArrowUp"),
	isDownPressed: () => pressedKeys.has("KeyS") || pressedKeys.has("ArrowDown"),
	onResetPressed: (cb) => {
		resetHandler = cb;
	},
	onScoreChange: (playerScore, aiScore) => {
		if (scoreEl) {
			scoreEl.textContent = `YOU  ${playerScore}  :  ${aiScore}  AI`;
		}
	},
	getAspectRatio: () => window.innerWidth / Math.max(window.innerHeight, 1),
});

window.addEventListener("resize", () => {
	camera.aspect = window.innerWidth / Math.max(window.innerHeight, 1);
	camera.updateProjectionMatrix();
	renderer.setSize(window.innerWidth, window.innerHeight);
});