import { PHYSICS as CANNON, THREE } from "@rbxts/three-rbx/web";
import { MeshLike, PhysicsWorldLike, RigidBodyLike, Vec3Like } from "../src/shared/games/GameTypes";

export class CannonRigidBody implements RigidBodyLike {
	public readonly cannonBody: CANNON.Body;
	public bodyType: "dynamic" | "kinematic" | "static";

	constructor(
		public readonly mesh: MeshLike,
		options: { bodyType?: "dynamic" | "kinematic" | "static"; density?: number },
	) {
		this.bodyType = options.bodyType ?? "dynamic";
		const threeMesh = mesh as unknown as THREE.Mesh;
		const params = (threeMesh.geometry as unknown as { parameters?: Record<string, number> }).parameters ?? {};
		const radius = params.radius ?? 1.2;
		const volume = (4 / 3) * Math.PI * radius * radius * radius;
		const mass = this.bodyType === "dynamic" ? Math.max(0.5, volume * (options.density ?? 1)) : 0;

		this.cannonBody = new CANNON.Body({
			mass,
			shape: new CANNON.Sphere(radius),
			linearDamping: 0.1,
		});
		this.cannonBody.position.set(mesh.position.x, mesh.position.y, mesh.position.z);
	}

	public applyImpulse(impulse: Vec3Like): void {
		this.cannonBody.wakeUp();
		this.cannonBody.applyImpulse(new CANNON.Vec3(impulse.x, impulse.y, impulse.z));
	}

	public getLinearVelocity(target?: Vec3Like): Vec3Like {
		const v = this.cannonBody.velocity;
		if (target) {
			target.set(v.x, v.y, v.z);
			return target;
		}
		return new THREE.Vector3(v.x, v.y, v.z) as unknown as Vec3Like;
	}

	public teleport(position: Vec3Like): void {
		this.cannonBody.position.set(position.x, position.y, position.z);
		this.cannonBody.velocity.set(0, 0, 0);
		this.mesh.position.set(position.x, position.y, position.z);
	}
}

export class CannonPhysicsWorld implements PhysicsWorldLike {
	private world: CANNON.World;
	private bodies: CannonRigidBody[] = [];

	constructor(gravity = 0) {
		this.world = new CANNON.World({ gravity: new CANNON.Vec3(0, -gravity, 0) });
	}

	public addBody(mesh: MeshLike, options = {}): RigidBodyLike {
		const rb = new CannonRigidBody(mesh, options);
		this.bodies.push(rb);
		this.world.addBody(rb.cannonBody);
		return rb;
	}

	public step(dt: number): void {
		this.world.step(1 / 60, dt, 3);
		for (const b of this.bodies) {
			if (b.bodyType === "dynamic") {
				b.mesh.position.set(b.cannonBody.position.x, b.cannonBody.position.y, b.cannonBody.position.z);
			}
		}
	}
}