import { describe, expect, it } from "vitest";
import * as THREE from "@rbxts/three-rbx";
import { CYBER_SHIP_OBJ } from "../src/shared/games/CyberShipModel";

describe("three-rbx unit tests", () => {
	it("supports mutable Vector3 math and Color hex parsing", () => {
		const v = new THREE.Vector3(1, 2, 3);
		v.add(new THREE.Vector3(3, 4, 5)).multiplyScalar(2);
		expect(v.x).toBe(8);
		expect(v.y).toBe(12);
		expect(v.z).toBe(16);

		const c = new THREE.Color(0x00ff80);
		expect(c.r).toBeCloseTo(0);
		expect(c.g).toBeCloseTo(1);
		expect(c.b).toBeCloseTo(128 / 255, 2);
	});

	it("builds Object3D scene hierarchy and finds objects by name", () => {
		const scene = new THREE.Scene();
		const group = new THREE.Group("ShipGroup");
		const wing = new THREE.Mesh(new THREE.BoxGeometry(4, 1, 2), new THREE.MeshBasicMaterial({ color: 0xff0055 }));
		wing.name = "LeftWing";
		wing.position.set(5, 2, 0);

		group.add(wing);
		scene.add(group);
		scene.updateMatrixWorld();

		expect(scene.getObjectByName("LeftWing")).toBe(wing);
		expect(wing.instance.Position.X).toBe(5);
		expect(wing.instance.Position.Y).toBe(2);
	});

	it("maps Spritesheet UV repeat & offset onto Roblox ImageRectSize and ImageRectOffset", () => {
		const tex = new THREE.Texture("rbxassetid://123456");
		tex.imageWidth = 512;
		tex.imageHeight = 256;
		// Select col 2, row 1 (top row in 4x2 grid)
		tex.repeat.set(0.25, 0.5);
		tex.offset.set(0.5, 0.5);

		const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex }));
		sprite.scale.set(2, 3, 1);
		sprite.updateMatrixWorld();

		expect(sprite.imageLabel.ImageRectSize.X).toBe(128);
		expect(sprite.imageLabel.ImageRectSize.Y).toBe(128);
		expect(sprite.imageLabel.ImageRectOffset.X).toBe(256);
		expect(sprite.imageLabel.ImageRectOffset.Y).toBe(0);
		expect(sprite.billboard.Size.XScale).toBe(2);
		expect(sprite.billboard.Size.YScale).toBe(3);
	});

	it("parses .obj 3D models via OBJLoader", () => {
		const loader = new THREE.OBJLoader();
		const model = loader.parse(CYBER_SHIP_OBJ);

		expect(model.children.length).toBeGreaterThan(1);
		const hull = model.children[0] as THREE.Mesh;
		const posAttr = hull.geometry.getAttribute("position");
		expect(posAttr?.getCount()).toBe(30); // 10 triangles * 3 vertices
	});

	it("interpolates AnimationMixer keyframes accurately", () => {
		const root = new THREE.Group("Root");
		const platform = new THREE.Mesh(new THREE.BoxGeometry(2, 1, 2), new THREE.MeshStandardMaterial());
		platform.name = "Bridge";
		root.add(platform);

		const track = new THREE.VectorKeyframeTrack("Bridge.position", [0, 2], [0, 0, 0, 10, 4, -8]);
		const clip = new THREE.AnimationClip("Slide", 2, [track]);
		const mixer = new THREE.AnimationMixer(root);
		mixer.clipAction(clip).play();

		mixer.update(1);
		expect(platform.position.x).toBeCloseTo(5);
		expect(platform.position.y).toBeCloseTo(2);
		expect(platform.position.z).toBeCloseTo(-4);
	});

	it("performs Raycaster intersection against scene meshes", () => {
		const scene = new THREE.Scene();
		const target = new THREE.Mesh(new THREE.BoxGeometry(2, 2, 2), new THREE.MeshBasicMaterial());
		scene.add(target);

		const raycaster = new THREE.Raycaster();
		raycaster.set(new THREE.Vector3(0, 5, 0), new THREE.Vector3(0, -1, 0));
		const hits = raycaster.intersectObject(scene);

		expect(hits.length).toBe(1);
		expect(hits[0].object).toBe(target);
	});

	it("exposes Roblox PhysicsWorld, RigidBody impulses, and joints", () => {
		const world = new THREE.PHYSICS.PhysicsWorld(50);
		const ship = new THREE.Mesh(new THREE.SphereGeometry(1.5), new THREE.MeshStandardMaterial());
		const body = world.addBody(ship, { bodyType: "dynamic", density: 1.0 });

		body.applyImpulse(new THREE.Vector3(100, 0, -50));
		const vel = body.getLinearVelocity();
		expect(vel.x).toBeCloseTo(10);
		expect(vel.z).toBeCloseTo(-5);

		body.teleport(new THREE.Vector3(0, 10, 0));
		expect(ship.position.y).toBe(10);
		expect(body.getLinearVelocity().length()).toBe(0);
	});
});