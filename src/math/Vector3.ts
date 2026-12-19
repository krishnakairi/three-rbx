import { RbxVector3, rbxVec3 } from "../internal/rbx";
import { Euler } from "./Euler";
import { Quaternion } from "./Quaternion";

export class Vector3 {
	constructor(public x = 0, public y = 0, public z = 0) {}

	public set(x: number, y: number, z: number): this {
		this.x = x;
		this.y = y;
		this.z = z;
		return this;
	}

	public copy(v: Vector3): this {
		this.x = v.x;
		this.y = v.y;
		this.z = v.z;
		return this;
	}

	public add(v: Vector3): this {
		this.x += v.x;
		this.y += v.y;
		this.z += v.z;
		return this;
	}

	public addScaledVector(v: Vector3, s: number): this {
		this.x += v.x * s;
		this.y += v.y * s;
		this.z += v.z * s;
		return this;
	}

	public sub(v: Vector3): this {
		this.x -= v.x;
		this.y -= v.y;
		this.z -= v.z;
		return this;
	}

	public subVectors(a: Vector3, b: Vector3): this {
		this.x = a.x - b.x;
		this.y = a.y - b.y;
		this.z = a.z - b.z;
		return this;
	}

	public multiplyScalar(s: number): this {
		this.x *= s;
		this.y *= s;
		this.z *= s;
		return this;
	}

	public divideScalar(s: number): this {
		if (s !== 0) {
			this.x /= s;
			this.y /= s;
			this.z /= s;
		}
		return this;
	}

	public dot(v: Vector3): number {
		return this.x * v.x + this.y * v.y + this.z * v.z;
	}

	public cross(v: Vector3): this {
		const ax = this.x;
		const ay = this.y;
		const az = this.z;
		this.x = ay * v.z - az * v.y;
		this.y = az * v.x - ax * v.z;
		this.z = ax * v.y - ay * v.x;
		return this;
	}

	public lengthSq(): number {
		return this.x * this.x + this.y * this.y + this.z * this.z;
	}

	public length(): number {
		return math.sqrt(this.lengthSq());
	}

	public normalize(): this {
		return this.divideScalar(this.length() || 1);
	}

	public distanceTo(v: Vector3): number {
		const dx = this.x - v.x;
		const dy = this.y - v.y;
		const dz = this.z - v.z;
		return math.sqrt(dx * dx + dy * dy + dz * dz);
	}

	public lerp(v: Vector3, alpha: number): this {
		this.x += (v.x - this.x) * alpha;
		this.y += (v.y - this.y) * alpha;
		this.z += (v.z - this.z) * alpha;
		return this;
	}

	public applyEuler(euler: Euler): this {
		return this.fromRoblox(euler.toCFrame().VectorToWorldSpace(this.toRoblox()));
	}

	public applyQuaternion(q: Quaternion): this {
		return this.fromRoblox(q.toCFrame().VectorToWorldSpace(this.toRoblox()));
	}

	public fromRoblox(v: RbxVector3): this {
		this.x = v.X;
		this.y = v.Y;
		this.z = v.Z;
		return this;
	}

	public toRoblox(): RbxVector3 {
		return rbxVec3(this.x, this.y, this.z);
	}

	public clone(): Vector3 {
		return new Vector3(this.x, this.y, this.z);
	}
}