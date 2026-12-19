import { Euler } from "./Euler";
import { Vector3 } from "./Vector3";

export class Quaternion {
	constructor(public x = 0, public y = 0, public z = 0, public w = 1) {}

	public set(x: number, y: number, z: number, w: number): this {
		this.x = x;
		this.y = y;
		this.z = z;
		this.w = w;
		return this;
	}

	public copy(q: Quaternion): this {
		this.x = q.x;
		this.y = q.y;
		this.z = q.z;
		this.w = q.w;
		return this;
	}

	public setFromEuler(euler: Euler): this {
		const c1 = math.cos(euler.x / 2);
		const c2 = math.cos(euler.y / 2);
		const c3 = math.cos(euler.z / 2);
		const s1 = math.sin(euler.x / 2);
		const s2 = math.sin(euler.y / 2);
		const s3 = math.sin(euler.z / 2);

		this.x = s1 * c2 * c3 + c1 * s2 * s3;
		this.y = c1 * s2 * c3 - s1 * c2 * s3;
		this.z = c1 * c2 * s3 + s1 * s2 * c3;
		this.w = c1 * c2 * c3 - s1 * s2 * s3;
		return this;
	}

	public setFromAxisAngle(axis: Vector3, angle: number): this {
		const halfAngle = angle / 2;
		const s = math.sin(halfAngle);
		this.x = axis.x * s;
		this.y = axis.y * s;
		this.z = axis.z * s;
		this.w = math.cos(halfAngle);
		return this;
	}

	public setFromCFrame(cf: CFrame): this {
		const [axis, angle] = cf.ToAxisAngle();
		const half = angle / 2;
		const s = math.sin(half);
		this.x = axis.X * s;
		this.y = axis.Y * s;
		this.z = axis.Z * s;
		this.w = math.cos(half);
		return this;
	}

	public toCFrame(): CFrame {
		return new CFrame(0, 0, 0, this.x, this.y, this.z, this.w);
	}

	public clone(): Quaternion {
		return new Quaternion(this.x, this.y, this.z, this.w);
	}
}