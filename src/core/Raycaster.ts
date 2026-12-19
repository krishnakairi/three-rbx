import { Workspace } from "@rbxts/services";
import { Vector3 } from "../math/Vector3";
import { Object3D } from "./Object3D";

export interface Intersection {
	distance: number;
	point: Vector3;
	object: Object3D;
}

export class Raycaster {
	public ray: { origin: Vector3; direction: Vector3 };

	constructor(
		origin = new Vector3(),
		direction = new Vector3(0, 0, -1),
		public near = 0,
		public far = 1000,
	) {
		this.ray = { origin: origin.clone(), direction: direction.clone().normalize() };
	}

	public set(origin: Vector3, direction: Vector3): void {
		this.ray.origin.copy(origin);
		this.ray.direction.copy(direction).normalize();
	}

	public intersectObjects(objects: Object3D[], recursive = true): Intersection[] {
		const partToObj = new Map<Instance, Object3D>();
		const whitelist: Instance[] = [];

		for (const root of objects) {
			if (recursive) {
				root.traverse((obj) => {
					if (obj.instance && obj.instance.IsA("BasePart")) {
						partToObj.set(obj.instance, obj);
						whitelist.push(obj.instance);
					}
				});
			} else if (root.instance && root.instance.IsA("BasePart")) {
				partToObj.set(root.instance, root);
				whitelist.push(root.instance);
			}
		}

		if (whitelist.size() === 0) return [];

		const params = new RaycastParams();
		params.FilterType = Enum.RaycastFilterType.Include;
		params.FilterDescendantsInstances = whitelist;

		const start = this.ray.origin.clone().addScaledVector(this.ray.direction, this.near).toRoblox();
		const dir = this.ray.direction.clone().multiplyScalar(this.far - this.near).toRoblox();
		const result = Workspace.Raycast(start, dir, params);

		if (!result) return [];
		const hitObj = partToObj.get(result.Instance);
		if (!hitObj) return [];

		return [
			{
				distance: result.Distance + this.near,
				point: new Vector3().fromRoblox(result.Position),
				object: hitObj,
			},
		];
	}

	public intersectObject(object: Object3D, recursive = true): Intersection[] {
		return this.intersectObjects([object], recursive);
	}
}