// Platform-agnostic Ping Pong game compatible with both `three` (Browser) and `three-rbx` (Roblox)

export interface Vec3Like {
	x: number;
	y: number;
	z: number;
	set(x: number, y: number, z: number): unknown;
}

export interface Object3DLike {
	position: Vec3Like;
	add(...objects: Object3DLike[]): unknown;
	lookAt(x: number, y: number, z: number): void;
}

export interface SceneLike extends Object3DLike {
	background?: unknown;
}

export interface CameraLike extends Object3DLike {
	aspect: number;
	updateProjectionMatrix(): void;
}

export interface RendererLike {
	render(scene: SceneLike, camera: CameraLike): void;
	setAnimationLoop(callback: ((timeMs: number) => void) | undefined): void;
}

export interface ThreeAPI {
	Scene: new () => SceneLike;
	PerspectiveCamera: new (fov?: number, aspect?: number, near?: number, far?: number) => CameraLike;
	AmbientLight: new (color?: number, intensity?: number) => Object3DLike;
	PointLight: new (color?: number, intensity?: number, distance?: number, decay?: number) => Object3DLike;
	Group: new () => Object3DLike;
	BoxGeometry: new (width?: number, height?: number, depth?: number) => unknown;
	SphereGeometry: new (radius?: number) => unknown;
	MeshStandardMaterial: new (params: { color?: number; roughness?: number; metalness?: number }) => unknown;
	MeshBasicMaterial: new (params: { color?: number }) => unknown;
	Mesh: new (geometry: unknown, material: unknown) => Object3DLike;
	Color: new (color?: number) => unknown;
}

export interface PlatformAdapter {
	math: {
		abs: (value: number) => number;
		cos: (value: number) => number;
		min: (a: number, b: number) => number;
		random: () => number;
		sin: (value: number) => number;
		sqrt: (value: number) => number;
	};
	pi: number;
	isUpPressed(): boolean;
	isDownPressed(): boolean;
	onResetPressed(callback: () => void): void;
	onScoreChange(playerScore: number, aiScore: number): void;
	getAspectRatio(): number;
}

function clamp(v: number, min: number, max: number): number {
	return v < min ? min : v > max ? max : v;
}

function sign(v: number): number {
	return v > 0 ? 1 : v < 0 ? -1 : 0;
}

export function startPingPongGame(
	THREE: ThreeAPI,
	renderer: RendererLike,
	platform: PlatformAdapter,
): { camera: CameraLike } {
	const { math: numberOps, pi } = platform;
	const COURT_WIDTH = 28;
	const COURT_DEPTH = 16;
	const PADDLE_WIDTH = 0.7;
	const PADDLE_HEIGHT = 1.0;
	const PADDLE_DEPTH = 3.6;
	const PADDLE_X = COURT_WIDTH / 2 - 1.5;
	const BALL_RADIUS = 0.55;

	const PLAYER_SPEED = 18;
	const AI_SPEED = 13.5;
	const INITIAL_BALL_SPEED = 15;
	const MAX_BALL_SPEED = 32;

	const scene = new THREE.Scene();
	scene.background = new THREE.Color(0x020617);

	const camera = new THREE.PerspectiveCamera(58, platform.getAspectRatio(), 0.1, 200);
	camera.position.set(0, 24, 15);
	camera.lookAt(0, 0, 0);

	const ambient = new THREE.AmbientLight(0x8899bb, 1.2);
	const topLight = new THREE.PointLight(0xffffff, 2.2, 60, 0);
	topLight.position.set(0, 14, 0);
	scene.add(ambient, topLight);

	const court = new THREE.Mesh(
		new THREE.BoxGeometry(COURT_WIDTH, 0.6, COURT_DEPTH),
		new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.7 }),
	);
	court.position.set(0, -0.3, 0);
	scene.add(court);

	const wallMaterial = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.7 });
	const topWall = new THREE.Mesh(new THREE.BoxGeometry(COURT_WIDTH + 1, 1.2, 0.6), wallMaterial);
	topWall.position.set(0, 0.5, -COURT_DEPTH / 2 - 0.3);

	const bottomWall = new THREE.Mesh(new THREE.BoxGeometry(COURT_WIDTH + 1, 1.2, 0.6), wallMaterial);
	bottomWall.position.set(0, 0.5, COURT_DEPTH / 2 + 0.3);
	scene.add(topWall, bottomWall);

	const netGroup = new THREE.Group();
	for (let z = -COURT_DEPTH / 2 + 1; z <= COURT_DEPTH / 2 - 1; z += 2) {
		const dash = new THREE.Mesh(
			new THREE.BoxGeometry(0.2, 0.08, 1.0),
			new THREE.MeshBasicMaterial({ color: 0x475569 }),
		);
		dash.position.set(0, 0.04, z);
		netGroup.add(dash);
	}
	scene.add(netGroup);

	const playerPaddle = new THREE.Mesh(
		new THREE.BoxGeometry(PADDLE_WIDTH, PADDLE_HEIGHT, PADDLE_DEPTH),
		new THREE.MeshBasicMaterial({ color: 0x00ff88 }),
	);
	playerPaddle.position.set(-PADDLE_X, PADDLE_HEIGHT / 2, 0);

	const aiPaddle = new THREE.Mesh(
		new THREE.BoxGeometry(PADDLE_WIDTH, PADDLE_HEIGHT, PADDLE_DEPTH),
		new THREE.MeshBasicMaterial({ color: 0xff3366 }),
	);
	aiPaddle.position.set(PADDLE_X, PADDLE_HEIGHT / 2, 0);

	const ball = new THREE.Mesh(
		new THREE.SphereGeometry(BALL_RADIUS),
		new THREE.MeshBasicMaterial({ color: 0xfacc15 }),
	);
	ball.position.set(0, BALL_RADIUS, 0);

	scene.add(playerPaddle, aiPaddle, ball);

	let playerScore = 0;
	let aiScore = 0;
	let ballVx = INITIAL_BALL_SPEED;
	let ballVz = 6;
	let serveDelay = 0.6;
	let lastTimeMs = 0;

	function resetBall(directionX: number): void {
		ball.position.set(0, BALL_RADIUS, 0);
		const angle = (numberOps.random() - 0.5) * 0.9;
		ballVx = numberOps.cos(angle) * INITIAL_BALL_SPEED * directionX;
		ballVz = numberOps.sin(angle) * INITIAL_BALL_SPEED;
		serveDelay = 0.65;
	}

	platform.onResetPressed(() => {
		playerScore = 0;
		aiScore = 0;
		platform.onScoreChange(playerScore, aiScore);
		resetBall(1);
	});

	const halfZLimit = COURT_DEPTH / 2 - PADDLE_DEPTH / 2;
	const ballWallLimit = COURT_DEPTH / 2 - BALL_RADIUS;

	renderer.setAnimationLoop((timeMs) => {
		const dt = lastTimeMs === 0 ? 0.016 : clamp((timeMs - lastTimeMs) / 1000, 0, 0.05);
		lastTimeMs = timeMs;

		let moveDir = 0;
		if (platform.isUpPressed()) moveDir -= 1;
		if (platform.isDownPressed()) moveDir += 1;

		playerPaddle.position.z = clamp(
			playerPaddle.position.z + moveDir * PLAYER_SPEED * dt,
			-halfZLimit,
			halfZLimit,
		);

		const aiDiff = ball.position.z - aiPaddle.position.z;
		if (numberOps.abs(aiDiff) > 0.15) {
			const aiStep = sign(aiDiff) * numberOps.min(numberOps.abs(aiDiff), AI_SPEED * dt);
			aiPaddle.position.z = clamp(aiPaddle.position.z + aiStep, -halfZLimit, halfZLimit);
		}

		if (serveDelay > 0) {
			serveDelay -= dt;
		} else {
			ball.position.x += ballVx * dt;
			ball.position.z += ballVz * dt;

			if (ball.position.z <= -ballWallLimit) {
				ball.position.z = -ballWallLimit;
				ballVz = numberOps.abs(ballVz);
			} else if (ball.position.z >= ballWallLimit) {
				ball.position.z = ballWallLimit;
				ballVz = -numberOps.abs(ballVz);
			}

			const leftFace = -PADDLE_X + PADDLE_WIDTH / 2 + BALL_RADIUS;
			if (
				ballVx < 0 &&
				ball.position.x <= leftFace &&
				ball.position.x >= -PADDLE_X - PADDLE_WIDTH / 2 &&
				numberOps.abs(ball.position.z - playerPaddle.position.z) <= PADDLE_DEPTH / 2 + BALL_RADIUS
			) {
				ball.position.x = leftFace;
				const offset = (ball.position.z - playerPaddle.position.z) / (PADDLE_DEPTH / 2);
				const nextSpeed = numberOps.min(numberOps.sqrt(ballVx * ballVx + ballVz * ballVz) * 1.06, MAX_BALL_SPEED);
				const bounceAngle = clamp(offset, -1, 1) * (pi / 3.2);
				ballVx = numberOps.cos(bounceAngle) * nextSpeed;
				ballVz = numberOps.sin(bounceAngle) * nextSpeed;
			}

			const rightFace = PADDLE_X - PADDLE_WIDTH / 2 - BALL_RADIUS;
			if (
				ballVx > 0 &&
				ball.position.x >= rightFace &&
				ball.position.x <= PADDLE_X + PADDLE_WIDTH / 2 &&
				numberOps.abs(ball.position.z - aiPaddle.position.z) <= PADDLE_DEPTH / 2 + BALL_RADIUS
			) {
				ball.position.x = rightFace;
				const offset = (ball.position.z - aiPaddle.position.z) / (PADDLE_DEPTH / 2);
				const nextSpeed = numberOps.min(numberOps.sqrt(ballVx * ballVx + ballVz * ballVz) * 1.06, MAX_BALL_SPEED);
				const bounceAngle = clamp(offset, -1, 1) * (pi / 3.2);
				ballVx = -numberOps.cos(bounceAngle) * nextSpeed;
				ballVz = numberOps.sin(bounceAngle) * nextSpeed;
			}

			if (ball.position.x < -COURT_WIDTH / 2 - 1) {
				aiScore += 1;
				platform.onScoreChange(playerScore, aiScore);
				resetBall(1);
			} else if (ball.position.x > COURT_WIDTH / 2 + 1) {
				playerScore += 1;
				platform.onScoreChange(playerScore, aiScore);
				resetBall(-1);
			}
		}

		renderer.render(scene, camera);
	});

	return { camera };
}