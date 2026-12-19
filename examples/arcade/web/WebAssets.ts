import { THREE } from "@rbxts/three-rbx/web";

// Generates a 4x2 spritesheet CanvasTexture:
// Row 1 (top):    0..3 = Hero run frames
// Row 0 (bottom): 0..1 = Spinning gold coin, 2..3 = Red drone
export function createSpritesheetTexture(): THREE.CanvasTexture {
	const canvas = document.createElement("canvas");
	canvas.width = 512;
	canvas.height = 256;
	const ctx = canvas.getContext("2d")!;
	const cell = 128;

	// Row 1 (top half, y = 0): Hero 4 run frames
	for (let col = 0; col < 4; col++) {
		const ox = col * cell;
		const oy = 0;
		// Body & visor
		ctx.fillStyle = "#38bdf8";
		ctx.fillRect(ox + 38, oy + 42, 52, 50);
		ctx.fillStyle = "#0f172a";
		ctx.fillRect(ox + 58, oy + 50, 28, 14);
		// Head / helmet
		ctx.fillStyle = "#00ffaa";
		ctx.fillRect(ox + 44, oy + 20, 40, 24);
		// Animated legs
		const legOffset = (col % 2 === 0 ? 1 : -1) * 14;
		ctx.fillStyle = "#e2e8f0";
		ctx.fillRect(ox + 44 + legOffset, oy + 92, 14, 24);
		ctx.fillRect(ox + 70 - legOffset, oy + 92, 14, 24);
	}

	// Row 0 (bottom half, y = 128): Coins (cols 0-1) & Drones (cols 2-3)
	for (let col = 0; col < 2; col++) {
		const cx = col * cell + cell / 2;
		const cy = cell + cell / 2;
		const rx = col === 0 ? 38 : 18;
		ctx.fillStyle = "#facc15";
		ctx.beginPath();
		ctx.ellipse(cx, cy, rx, 38, 0, 0, Math.PI * 2);
		ctx.fill();
		ctx.strokeStyle = "#fef08a";
		ctx.lineWidth = 6;
		ctx.stroke();
	}

	for (let col = 2; col < 4; col++) {
		const cx = col * cell + cell / 2;
		const cy = cell + cell / 2;
		ctx.fillStyle = "#f43f5e";
		ctx.beginPath();
		ctx.arc(cx, cy, 34, 0, Math.PI * 2);
		ctx.fill();
		ctx.fillStyle = col === 2 ? "#fde047" : "#ffffff";
		ctx.beginPath();
		ctx.arc(cx, cy, 12, 0, Math.PI * 2);
		ctx.fill();
	}

	const tex = new THREE.CanvasTexture(canvas);
	tex.magFilter = THREE.NearestFilter;
	tex.wrapS = THREE.RepeatWrapping;
	tex.wrapT = THREE.RepeatWrapping;
	return tex;
}