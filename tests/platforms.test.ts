import { Body, World } from "cannon-es";
import { Scene } from "three";
import { describe, expect, it } from "vitest";
import * as WEB from "../src-js/web";
import * as ROBLOX from "../src";
import { Workspace } from "./rbx-mock";

describe("platform entry points", () => {
	it("exposes the actual Three.js and cannon-es implementations on web", () => {
		const scene = new WEB.THREE.Scene();
		expect(scene).toBeInstanceOf(Scene);
		scene.add(new WEB.Mesh(new WEB.BoxGeometry()));
		expect(scene.children).toHaveLength(1);

		const world = new WEB.PHYSICS.World({ gravity: new WEB.PHYSICS.Vec3(0, -9.81, 0) });
		const body = new Body({ mass: 1 });
		world.addBody(body);
		world.step(1 / 60);
		expect(world).toBeInstanceOf(World);
		expect(body.position.y).toBeLessThan(0);
	});

	it("exposes Roblox instances and native physics through the Roblox entry point", () => {
		const scene = new ROBLOX.THREE.Scene();
		const mesh = new ROBLOX.Mesh(new ROBLOX.BoxGeometry(), new ROBLOX.MeshBasicMaterial());
		scene.add(mesh);
		const world = new ROBLOX.PHYSICS.PhysicsWorld(60);
		const body = world.addBody(mesh);

		expect(body.part.Parent).toBe(scene.instance);
		expect(body.part.Anchored).toBe(false);
		expect(Workspace.Gravity).toBe(60);
	});
});
