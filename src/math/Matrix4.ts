import { Vector3 } from "./Vector3";
import { Quaternion } from "./Quaternion";

export class Matrix4 {
	public cframe = new CFrame();
	public scale = new Vector3(1, 1, 1);

	public compose(position: Vector3, quaternion: Quaternion, scale: Vector3): this {
		this.cframe = new CFrame(position.toRoblox()).mul(quaternion.toCFrame());
		this.scale.copy(scale);
		return this;
	}

	public clone(): Matrix4 {
		const m = new Matrix4();
		m.cframe = this.cframe;
		m.scale.copy(this.scale);
		return m;
	}
}