import { GameHandle, GameInputAdapter, RendererLike, SpriteLike, TextureLike, ThreeAPI } from "./GameTypes";

// 4 columns x 2 rows spritesheet layout:
// Row 1 (top):    0..3 = Hero Run Cycle
// Row 0 (bottom): 0..1 = Spinning Coin, 2..3 = Enemy Drone
const SHEET_COLS = 4;
const SHEET_ROWS = 2;

function setSpriteFrame(sprite: SpriteLike, col: number, row: number, flipX = false): void {
	const tex = sprite.material.map;
	if (!tex) return;
	const rx = flipX ? -1 / SHEET_COLS : 1 / SHEET_COLS;
	const ry = 1 / SHEET_ROWS;
	const ox = flipX ? (col + 1) / SHEET_COLS : col / SHEET_COLS;
	const oy = row / SHEET_ROWS;
	tex.repeat.set(rx, ry);
	tex.offset.set(ox, oy);
}

export function startSpriteRunner2D(
	THREE: ThreeAPI,
	renderer: RendererLike,
	input: GameInputAdapter,
	spritesheetUri: string,
): GameHandle {
	const { math: numberOps } = input;
	const scene = new THREE.Scene();
	scene.background = new THREE.Color(0x0b1026);

	const halfHeight = 7;
	const halfWidth = halfHeight * input.getAspectRatio();
	const camera = new THREE.OrthographicCamera(-halfWidth, halfWidth, halfHeight, -halfHeight, 0.1, 100);
	camera.position.set(0, 0, 20);
	camera.lookAt(0, 0, 0);

	const texLoader = new THREE.TextureLoader();

	function makeSheetTexture(): TextureLike {
		return texLoader.load(spritesheetUri);
	}

	// Ground tiles (2D visual platforms)
	const groundMat = new THREE.MeshBasicMaterial({ color: 0x1e293b });
	const floor = new THREE.Mesh(new THREE.BoxGeometry(26, 1.2, 0.5), groundMat);
	floor.position.set(0, -5.2, -1);

	const ledgeA = new THREE.Mesh(new THREE.BoxGeometry(5.5, 0.7, 0.5), new THREE.MeshBasicMaterial({ color: 0x334155 }));
	ledgeA.position.set(-5.5, -1.6, -1);

	const ledgeB = new THREE.Mesh(new THREE.BoxGeometry(5.5, 0.7, 0.5), new THREE.MeshBasicMaterial({ color: 0x334155 }));
	ledgeB.position.set(5.5, 0.4, -1);
	scene.add(floor, ledgeA, ledgeB);

	const platforms = [
		{ x: 0, y: -5.2, w: 26, h: 1.2 },
		{ x: -5.5, y: -1.6, w: 5.5, h: 0.7 },
		{ x: 5.5, y: 0.4, w: 5.5, h: 0.7 },
	];

	// Player Sprite (animated from spritesheet row 1)
	const player = new THREE.Sprite(new THREE.SpriteMaterial({ map: makeSheetTexture() }));
	player.scale.set(1.8, 1.8, 1);
	player.position.set(-8, -3.5, 0);
	setSpriteFrame(player, 0, 1);
	scene.add(player);

	// Coin Sprites (animated from spritesheet row 0, cols 0..1)
	const coinPositions = [
		[-5.5, -0.2],
		[5.5, 1.8],
		[0, -3.6],
		[9.5, -3.6],
	];
	const coins: { sprite: SpriteLike; collected: boolean }[] = [];
	for (const p of coinPositions) {
		const coin = new THREE.Sprite(new THREE.SpriteMaterial({ map: makeSheetTexture() }));
		coin.scale.set(1.2, 1.2, 1);
		coin.position.set(p[0], p[1], 0);
		setSpriteFrame(coin, 0, 0);
		scene.add(coin);
		coins.push({ sprite: coin, collected: false });
	}

	// Patrol Drone Sprite (animated from spritesheet row 0, cols 2..3)
	const drone = new THREE.Sprite(new THREE.SpriteMaterial({ map: makeSheetTexture() }));
	drone.scale.set(1.6, 1.6, 1);
	drone.position.set(2, -3.6, 0);
	setSpriteFrame(drone, 2, 0);
	scene.add(drone);

	let vx = 0;
	let vy = 0;
	let grounded = false;
	let facingLeft = false;
	let score = 0;
	let hits = 0;
	let hitCooldown = 0;
	const clock = new THREE.Clock();

	renderer.setAnimationLoop(() => {
		const dt = numberOps.min(clock.getDelta(), 0.05);
		const elapsed = clock.getElapsedTime();
		hitCooldown = numberOps.max(0, hitCooldown - dt);

		// Horizontal movement
		vx = 0;
		if (input.isKeyDown("LEFT")) {
			vx = -8.5;
			facingLeft = true;
		}
		if (input.isKeyDown("RIGHT")) {
			vx = 8.5;
			facingLeft = false;
		}
		if (input.isKeyDown("SPACE") && grounded) {
			vy = 14.5;
			grounded = false;
		}

		vy -= 30 * dt;
		player.position.x = numberOps.max(-11.5, numberOps.min(11.5, player.position.x + vx * dt));
		const prevY = player.position.y;
		player.position.y += vy * dt;

		// 2D AABB platform landing
		grounded = false;
		const halfPW = 0.7;
		const halfPH = 0.85;
		for (const plat of platforms) {
			const withinX = numberOps.abs(player.position.x - plat.x) <= plat.w * 0.5 + halfPW * 0.6;
			const platTop = plat.y + plat.h * 0.5;
			if (withinX && vy <= 0 && prevY - halfPH >= platTop - 0.35 && player.position.y - halfPH <= platTop) {
				player.position.y = platTop + halfPH;
				vy = 0;
				grounded = true;
			}
		}

		// Spritesheet animation frames
		const runCol = vx !== 0 ? numberOps.floor(elapsed * 10) % 4 : 0;
		setSpriteFrame(player, runCol, 1, facingLeft);

		const coinCol = numberOps.floor(elapsed * 5) % 2;
		for (const c of coins) {
			if (c.collected) continue;
			setSpriteFrame(c.sprite, coinCol, 0);
			if (player.position.distanceTo(c.sprite.position) < 1.35) {
				c.collected = true;
				c.sprite.visible = false;
				score += 1;
			}
		}

		// Drone patrol
		drone.position.x = numberOps.sin(elapsed * 1.8) * 6.5;
		drone.position.y = -3.5 + numberOps.sin(elapsed * 5) * 0.25;
		setSpriteFrame(drone, 2 + (numberOps.floor(elapsed * 6) % 2), 0);

		if (hitCooldown <= 0 && player.position.distanceTo(drone.position) < 1.25) {
			hitCooldown = 1.0;
			hits += 1;
			vy = 9;
		}

		input.onHudUpdate(`[2D Spritesheet] Coins: ${score}/4  |  Hits: ${hits}`);
		renderer.render(scene, camera);
	});

	return {
		camera,
		dispose() {
			renderer.setAnimationLoop(undefined);
			scene.dispose?.();
		},
	};
}