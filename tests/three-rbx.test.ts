import { describe, expect, it, vi } from "vitest";
import { AssetService } from "@rbxts/services";
import * as THREE from "../src";
import { Lighting, RunService, UserInputService, Workspace, instances } from "./rbx-mock";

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
		scene.updateWorldTransform();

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
		expect(sprite.imageLabel.ImageContent).toEqual({ kind: "uri", value: tex.assetId });
		expect(sprite.billboard.Size.XScale).toBe(2);
		expect(sprite.billboard.Size.YScale).toBe(3);
	});

	it("maps an EditableImage to sprites and mesh faces, and removes cleared maps", () => {
		const image = AssetService.CreateEditableImage({ Size: new Vector2(64, 32) });
		const map = new THREE.CanvasTexture(image);
		const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map }));
		expect(sprite.imageLabel.ImageRectSize).toMatchObject({ X: 64, Y: 32 });
		expect(sprite.imageLabel.ImageContent).toEqual({ kind: "object", value: image });

		const mesh = new THREE.Mesh(new THREE.PlaneGeometry(), new THREE.MeshBasicMaterial({ map }));
		expect(mesh.instance.FindFirstChildOfClass("Texture")?.ColorMapContent).toEqual({
			kind: "object",
			value: image,
		});
		mesh.material.map = undefined;
		mesh.applyMaterial();
		expect(mesh.instance.FindFirstChildOfClass("Texture")).toBeUndefined();
	});

	it("parses .obj 3D models via OBJLoader", () => {
		const loader = new THREE.OBJLoader();
		const model = loader.parse("v 1 2 3\nv 4 5 6\nv 7 9 10\nf 1/1 2/2 3/3");

		expect(model.children).toHaveLength(2);
		const hull = model.children[0];
		if (!(hull instanceof THREE.Mesh)) throw new Error("Expected an OBJ hull mesh");
		const posAttr = hull.geometry.getAttribute("position");
		expect(posAttr?.array).toEqual([1, 2, 3, 4, 5, 6, 7, 9, 10]);
		expect(hull.geometry.baseSize.Y).toBe(7);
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
		const material = new THREE.MeshStandardMaterial();
		const ship = new THREE.Mesh(new THREE.SphereGeometry(1.5), material);
		const ground = new THREE.Mesh(new THREE.BoxGeometry(), material);
		const decoration = new THREE.Mesh(new THREE.BoxGeometry(), material);
		const body = world.addBody(ship, { bodyType: "dynamic", density: 1.0 });
		const floor = world.addBody(ground, { bodyType: "static" });
		ship.applyMaterial();
		ground.updateMatrixWorld();
		expect(ship.instance.CanCollide).toBe(true);
		expect(ground.instance.CanCollide).toBe(true);
		expect(decoration.instance.CanCollide).toBe(false);
		expect(world.createHingeJoint(body, floor).Parent).toBe(ship.instance);

		body.applyImpulse(new THREE.Vector3(100, 0, -50));
		const vel = body.getLinearVelocity();
		expect(vel.x).toBeCloseTo(10);
		expect(vel.z).toBeCloseTo(-5);

		body.teleport(new THREE.Vector3(0, 10, 0));
		expect(ship.position.y).toBe(10);
		expect(body.getLinearVelocity().length()).toBe(0);
	});

	it("renders both camera types and releases the frame loop and post-processing", () => {
		const renderer = new THREE.RobloxRenderer({ postProcessing: true });
		const effects = instances.filter((instance) => instance.Parent === Lighting);
		const scene = new THREE.Scene().setBackground(0x123456);
		const camera = new THREE.OrthographicCamera(-1, 1, 1, -1);
		camera.position.z = 2;
		scene.fog = new THREE.Fog(0xffffff, 5, 50);
		renderer.render(scene, camera);
		expect(Workspace.CurrentCamera.FieldOfView).toBeCloseTo(53.13, 2);
		expect(Lighting.FogEnd).toBe(50);
		renderer.render(scene, new THREE.PerspectiveCamera(80));
		expect(Workspace.CurrentCamera.FieldOfView).toBe(80);

		const frame = vi.fn();
		renderer.setAnimationLoop(frame);
		RunService.RenderStepped.fire(0.02);
		expect(frame).toHaveBeenLastCalledWith(20, 0.02);
		expect(effects.map((effect) => effect.ClassName)).toEqual(["BloomEffect", "ColorCorrectionEffect"]);
		renderer.dispose();
		RunService.RenderStepped.fire(0.02);
		expect(frame).toHaveBeenCalledTimes(1);
		expect(effects.every((effect) => effect.Parent === undefined)).toBe(true);
	});

	it("applies orbit input until the controls are disposed", () => {
		const camera = new THREE.PerspectiveCamera();
		const controls = new THREE.OrbitControls(camera);
		controls.setSpherical(20, 0, 0);
		UserInputService.InputChanged.fire({ UserInputType: "MouseWheel", Position: { Z: 2 } });
		controls.update();
		expect(camera.position.z).toBeCloseTo(15);

		controls.dispose();
		UserInputService.InputChanged.fire({ UserInputType: "MouseWheel", Position: { Z: 2 } });
		controls.update();
		expect(camera.position.z).toBeCloseTo(15);
	});
});