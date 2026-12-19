import { Workspace } from "@rbxts/services";
import { Mesh } from "../objects/Mesh";
import { Vector3 } from "../math/Vector3";
import { RbxHingeConstraint, RbxSpringConstraint, RbxVectorForce } from "../internal/rbx";

export type BodyType = "dynamic" | "kinematic" | "static";

export interface RigidBodyOptions {
	bodyType?: BodyType;
	density?: number;
	friction?: number;
	restitution?: number;
	gravityScale?: number;
}

export class RigidBody {
	public readonly part: BasePart;
	public bodyType: BodyType;
	private gravityForce?: RbxVectorForce;
	private gravityScale = 1;
	private partRegistry: Map<Instance, RigidBody>;

	constructor(
		public readonly mesh: Mesh,
		options: RigidBodyOptions,
		partRegistry: Map<Instance, RigidBody>,
	) {
		this.part = mesh.instance;
		this.bodyType = options.bodyType ?? "dynamic";
		this.partRegistry = partRegistry;
		partRegistry.set(this.part, this);

		this.part.Size = mesh.geometry.baseSize;
		this.part.CFrame = mesh.getLocalCFrame().mul(mesh.geometry.localOffset);
		mesh.collisionOverride = true;
		this.part.CanCollide = true;

		if (this.bodyType === "dynamic") {
			this.part.Anchored = false;
			mesh.physicsControlled = true;
		} else {
			this.part.Anchored = true;
			mesh.physicsControlled = false;
		}

		this.part.CustomPhysicalProperties = new PhysicalProperties(
			options.density ?? 1.0,
			options.friction ?? 0.4,
			options.restitution ?? 0.3,
			1,
			1,
		);

		if (options.gravityScale !== undefined && options.gravityScale !== 1) {
			this.setGravityScale(options.gravityScale);
		}
	}

	public setGravityScale(scale: number): void {
		this.gravityScale = scale;
		if (!this.gravityForce) {
			const att = new Instance("Attachment");
			att.Parent = this.part;
			const vf = new Instance("VectorForce");
			vf.Attachment0 = att;
			vf.RelativeTo = Enum.ActuatorRelativeTo.World;
			vf.ApplyAtCenterOfMass = true;
			vf.Parent = this.part;
			this.gravityForce = vf;
		}
		const counterY = this.part.AssemblyMass * Workspace.Gravity * (1 - this.gravityScale);
		this.gravityForce.Force = new Vector3(0, counterY, 0).toRoblox();
	}

	public applyImpulse(impulse: Vector3): void {
		this.part.ApplyImpulse(impulse.toRoblox());
	}

	public getLinearVelocity(target = new Vector3()): Vector3 {
		return target.fromRoblox(this.part.AssemblyLinearVelocity);
	}

	public teleport(position: Vector3): void {
		this.part.AssemblyLinearVelocity = new Vector3(0, 0, 0).toRoblox();
		this.part.AssemblyAngularVelocity = new Vector3(0, 0, 0).toRoblox();
		this.part.CFrame = new CFrame(position.toRoblox());
		this.mesh.position.copy(position);
	}

	public onCollision(callback: (hit: { otherMesh?: Mesh }) => void): void {
		this.part.Touched.Connect((other) => {
			if (!other || other === this.part) return;
			const otherBody = this.partRegistry.get(other);
			callback({ otherMesh: otherBody?.mesh });
		});
	}

	public syncFromRoblox(): void {
		if (this.bodyType === "dynamic") {
			this.mesh.position.fromRoblox(this.part.Position);
			this.mesh.quaternion.setFromCFrame(this.part.CFrame);
			this.mesh.rotation.setFromCFrame(this.part.CFrame);
			if (this.gravityForce && this.gravityScale !== 1) {
				const counterY = this.part.AssemblyMass * Workspace.Gravity * (1 - this.gravityScale);
				this.gravityForce.Force = new Vector3(0, counterY, 0).toRoblox();
			}
		} else if (this.bodyType === "kinematic") {
			const prevPos = this.part.Position;
			const nextCf = this.mesh.getLocalCFrame().mul(this.mesh.geometry.localOffset);
			this.part.CFrame = nextCf;
			this.part.AssemblyLinearVelocity = nextCf.Position.sub(prevPos).mul(60);
		}
	}
}

export class PhysicsWorld {
	private bodies: RigidBody[] = [];
	private partRegistry = new Map<Instance, RigidBody>();

	constructor(gravity = 50) {
		Workspace.Gravity = gravity;
	}

	public addBody(mesh: Mesh, options: RigidBodyOptions = {}): RigidBody {
		const body = new RigidBody(mesh, options, this.partRegistry);
		this.bodies.push(body);
		return body;
	}

	public createHingeJoint(
		bodyA: RigidBody,
		bodyB: RigidBody,
		anchorLocalA = new Vector3(),
		anchorLocalB = new Vector3(),
		axis = new Vector3(0, 1, 0),
		motorSpeed = 0,
		maxTorque = 500000,
	): RbxHingeConstraint {
		const att0 = new Instance("Attachment");
		att0.Position = anchorLocalA.toRoblox();
		att0.Axis = axis.toRoblox();
		att0.Parent = bodyA.part;

		const att1 = new Instance("Attachment");
		att1.Position = anchorLocalB.toRoblox();
		att1.Axis = axis.toRoblox();
		att1.Parent = bodyB.part;

		const hinge = new Instance("HingeConstraint");
		hinge.Attachment0 = att0;
		hinge.Attachment1 = att1;
		if (motorSpeed !== 0) {
			hinge.ActuatorType = Enum.ActuatorType.Motor;
			hinge.AngularVelocity = motorSpeed;
			hinge.MotorMaxTorque = maxTorque;
		}
		hinge.Parent = bodyA.part;
		return hinge;
	}

	public createSpringJoint(
		bodyA: RigidBody,
		bodyB: RigidBody,
		stiffness = 1400,
		damping = 45,
		freeLength = 1.6,
	): RbxSpringConstraint {
		const att0 = new Instance("Attachment");
		att0.Parent = bodyA.part;
		const att1 = new Instance("Attachment");
		att1.Parent = bodyB.part;

		const spring = new Instance("SpringConstraint");
		spring.Attachment0 = att0;
		spring.Attachment1 = att1;
		spring.Stiffness = stiffness;
		spring.Damping = damping;
		spring.FreeLength = freeLength;
		spring.Parent = bodyA.part;
		return spring;
	}

	public getBodiesInRadius(center: Vector3, radius: number): RigidBody[] {
		const parts = Workspace.GetPartBoundsInRadius(center.toRoblox(), radius);
		const found: RigidBody[] = [];
		for (const part of parts) {
			const body = this.partRegistry.get(part);
			if (body) found.push(body);
		}
		return found;
	}

	public step(_dt: number): void {
		for (const body of this.bodies) {
			body.syncFromRoblox();
		}
	}
}