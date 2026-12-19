import { ASTEROID_OBJ, CYBER_SHIP_OBJ } from "./CyberShipModel";
import { GameHandle, GameInputAdapter, Object3DLike, PhysicsWorldLike, RendererLike, RigidBodyLike, ThreeAPI } from "./GameTypes";

export function startSpaceDefender3D(
	THREE: ThreeAPI,
	renderer: RendererLike,
	physicsWorld: PhysicsWorldLike,
	input: GameInputAdapter,
): GameHandle {
	const { math: numberOps } = input;
	renderer.shadowMap.enabled = true;
	renderer.toneMapping = THREE.ACESFilmicToneMapping;

	const scene = new THREE.Scene();
	scene.background = new THREE.Color(0x030613);
	scene.fog = new THREE.FogExp2(0x030613, 0.012);

	const camera = new THREE.PerspectiveCamera(62, input.getAspectRatio(), 0.1, 400);
	camera.position.set(0, 12, 18);
	camera.lookAt(0, 0, -10);

	const ambient = new THREE.AmbientLight(0x475569, 0.8);
	const sun = new THREE.DirectionalLight(0xe0f2fe, 1.8);
	sun.position.set(18, 30, 15);
	const engineGlow = new THREE.PointLight(0x00ffaa, 2.5, 25, 0);
	scene.add(ambient, sun, engineGlow);

	// Load 3D OBJ Ship Model
	const objLoader = new THREE.OBJLoader();
	const shipModel = objLoader.parse(CYBER_SHIP_OBJ);
	shipModel.position.set(0, 1.5, 6);
	scene.add(shipModel);

	// Invisible physics proxy sphere attached to ship movement
	const shipCollider = new THREE.Mesh(
		new THREE.SphereGeometry(1.5),
		new THREE.MeshBasicMaterial({ color: 0x00ffaa, transparent: true, opacity: 0.05 }),
	);
	shipCollider.position.set(0, 1.5, 6);
	scene.add(shipCollider);
	const shipBody = physicsWorld.addBody(shipCollider, { bodyType: "dynamic", gravityScale: 0, density: 1.0 });

	// Instanced Starfield
	const starCount = 60;
	const stars = new THREE.InstancedMesh(
		new THREE.BoxGeometry(0.25, 0.25, 0.25),
		new THREE.MeshBasicMaterial({ color: 0x94a3b8 }),
		starCount,
	);
	const m4 = new THREE.Matrix4();
	const sPos = new THREE.Vector3();
	const sQuat = new THREE.Quaternion();
	const sScale = new THREE.Vector3(1, 1, 1);
	for (let i = 0; i < starCount; i++) {
		sPos.set(
			THREE.MathUtils.randFloat(-45, 45),
			THREE.MathUtils.randFloat(-12, 24),
			THREE.MathUtils.randFloat(-90, 10),
		);
		m4.compose(sPos, sQuat, sScale);
		stars.setMatrixAt(i, m4);
		stars.setColorAt(i, new THREE.Color(i % 3 === 0 ? 0x38bdf8 : 0xf8fafc));
	}
	stars.instanceMatrix.needsUpdate = true;
	if (stars.instanceColor) stars.instanceColor.needsUpdate = true;
	scene.add(stars);

	// Asteroid wave built with 3D OBJ model + dynamic RigidBody
	const asteroids: { model: Object3DLike; body: RigidBodyLike }[] = [];
	const asteroidCount = 6;
	for (let i = 0; i < asteroidCount; i++) {
		const astModel = objLoader.parse(ASTEROID_OBJ);
		const ax = (i - 2.5) * 5.2;
		const az = -28 - (i % 3) * 14;
		astModel.position.set(ax, 1.5, az);
		scene.add(astModel);

		const astCollider = new THREE.Mesh(
			new THREE.SphereGeometry(1.2),
			new THREE.MeshBasicMaterial({ color: 0xf43f5e, transparent: true, opacity: 0.15 }),
		);
		astCollider.position.set(ax, 1.5, az);
		scene.add(astCollider);
		const astBody = physicsWorld.addBody(astCollider, { bodyType: "dynamic", gravityScale: 0, density: 1.5 });
		astBody.applyImpulse(new THREE.Vector3(0, 0, 95));
		asteroids.push({ model: astModel, body: astBody });
	}

	// Laser beam + Raycaster
	const laserGeo = new THREE.BufferGeometry();
	const laserAttr = new THREE.Float32BufferAttribute([0, -50, 0, 0, -50, -1], 3);
	laserGeo.setAttribute("position", laserAttr);
	const laser = new THREE.Line(laserGeo, new THREE.LineBasicMaterial({ color: 0xfacc15 }));
	scene.add(laser);

	const raycaster = new THREE.Raycaster();
	let destroyed = 0;
	let fireCd = 0;
	let laserFlash = 0;
	const clock = new THREE.Clock();

	renderer.setAnimationLoop(() => {
		const dt = numberOps.min(clock.getDelta(), 0.05);
		fireCd = numberOps.max(0, fireCd - dt);
		laserFlash = numberOps.max(0, laserFlash - dt);

		const thrust = new THREE.Vector3();
		if (input.isKeyDown("LEFT")) thrust.x -= 1;
		if (input.isKeyDown("RIGHT")) thrust.x += 1;
		if (input.isKeyDown("UP")) thrust.z -= 1;
		if (input.isKeyDown("DOWN")) thrust.z += 1;
		if (thrust.lengthSq() > 0) {
			thrust.normalize();
			thrust.multiplyScalar(280 * dt);
			shipBody.applyImpulse(thrust);
		}

		// Clamp ship bounds gently
		if (numberOps.abs(shipCollider.position.x) > 16 || shipCollider.position.z > 10 || shipCollider.position.z < -8) {
			shipBody.teleport(
				new THREE.Vector3(
					numberOps.max(-15, numberOps.min(15, shipCollider.position.x)),
					1.5,
					numberOps.max(-7, numberOps.min(9, shipCollider.position.z)),
				),
			);
		}

		if (input.isKeyDown("SPACE") && fireCd <= 0) {
			fireCd = 0.22;
			laserFlash = 0.09;
			raycaster.set(shipCollider.position, new THREE.Vector3(0, 0, -1));
			raycaster.far = 85;
			for (const ast of asteroids) {
				const hits = raycaster.intersectObject(ast.body.mesh, false);
				if (hits[0] !== undefined) {
					destroyed += 1;
					ast.body.teleport(new THREE.Vector3(THREE.MathUtils.randFloat(-14, 14), 1.5, -55));
					ast.body.applyImpulse(new THREE.Vector3(0, 0, 110));
				}
			}
		}

		physicsWorld.step(dt);

		// Sync 3D OBJ models to physics colliders
		shipModel.position.copy(shipCollider.position);
		shipModel.rotation.z = -shipBody.getLinearVelocity(new THREE.Vector3()).x * 0.04;
		engineGlow.position.copy(shipModel.position);

		for (const ast of asteroids) {
			ast.model.position.copy(ast.body.mesh.position);
			ast.model.rotation.y += dt * 1.4;
			ast.model.rotation.x += dt * 0.8;
			if (ast.body.mesh.position.z > 16) {
				ast.body.teleport(new THREE.Vector3(THREE.MathUtils.randFloat(-14, 14), 1.5, -55));
				ast.body.applyImpulse(new THREE.Vector3(0, 0, 110));
			}
		}

		if (laserFlash > 0) {
			laserAttr.setXYZ(0, shipModel.position.x, shipModel.position.y, shipModel.position.z - 2);
			laserAttr.setXYZ(1, shipModel.position.x, shipModel.position.y, shipModel.position.z - 60);
		} else {
			laserAttr.setXYZ(0, 0, -50, 0);
			laserAttr.setXYZ(1, 0, -50, -1);
		}
		laserAttr.needsUpdate = true;

		input.onHudUpdate(`[3D OBJ + Physics] Asteroids Blasted: ${destroyed}`);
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