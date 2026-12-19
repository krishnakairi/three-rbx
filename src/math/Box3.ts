import { Vector3 } from "./Vector3";

export class Box3 {
	constructor(
		public min = new Vector3(math.huge, math.huge, math.huge),
		public max = new Vector3(-math.huge, -math.huge, -math.huge),
	) {}

	public setFromCenterAndSize(center: Vector3, size: Vector3): this {
		this.min.set(center.x - size.x * 0.5, center.y - size.y * 0.5, center.z - size.z * 0.5);
		this.max.set(center.x + size.x * 0.5, center.y + size.y * 0.5, center.z + size.z * 0.5);
		return this;
	}

	public intersectsBox(box: Box3): boolean {
		return (
			box.max.x >= this.min.x &&
			box.min.x <= this.max.x &&
			box.max.y >= this.min.y &&
			box.min.y <= this.max.y &&
			box.max.z >= this.min.z &&
			box.min.z <= this.max.z
		);
	}

	public containsPoint(point: Vector3): boolean {
		return (
			point.x >= this.min.x &&
			point.x <= this.max.x &&
			point.y >= this.min.y &&
			point.y <= this.max.y &&
			point.z >= this.min.z &&
			point.z <= this.max.z
		);
	}
}