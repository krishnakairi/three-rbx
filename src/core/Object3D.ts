import { Vector3 } from "../math/Vector3";
import { Euler } from "../math/Euler";
import { Quaternion } from "../math/Quaternion";

let nextObjectId = 1;

export class Object3D {
	public readonly id: number;
	public name = "";
	public position = new Vector3(0, 0, 0);
	public rotation = new Euler(0, 0, 0);
	public quaternion = new Quaternion(0, 0, 0, 1);
	public scale = new Vector3(1, 1, 1);
	public visible = true;
	public castShadow = true;
	public receiveShadow = true;
	public physicsControlled = false;

	public parent?: Object3D;
	public children: Object3D[] = [];
	public instance?: Instance;

	protected lookAtTarget?: Vector3;
	private lastEuler = new Euler();
	private lastQuat = new Quaternion();

	constructor() {
		this.id = nextObjectId++;
	}

	public add(...objects: Object3D[]): this {
		for (const obj of objects) {
			if (obj === this) continue;
			if (obj.parent) {
				obj.parent.remove(obj);
			}
			obj.parent = this;
			this.children.push(obj);
			this.onChildAdded(obj);
		}
		return this;
	}

	public remove(...objects: Object3D[]): this {
		for (const obj of objects) {
			if (obj.parent === this) {
				obj.parent = undefined;
				this.children = this.children.filter((c) => c !== obj);
				if (obj.instance) {
					obj.instance.Parent = undefined;
				}
			}
		}
		return this;
	}

	public getObjectByName(name: string): Object3D | undefined {
		if (this.name === name) return this;
		for (const child of this.children) {
			const found = child.getObjectByName(name);
			if (found) return found;
		}
		return undefined;
	}

	public lookAt(x: number | Vector3, y?: number, z?: number): void {
		if (typeIs(x, "number")) {
			this.lookAtTarget = new Vector3(x, y ?? 0, z ?? 0);
		} else {
			this.lookAtTarget = x.clone();
		}
	}

	public clearLookAt(): void {
		this.lookAtTarget = undefined;
	}

	public traverse(callback: (object: Object3D) => void): void {
		callback(this);
		for (const child of this.children) {
			child.traverse(callback);
		}
	}

	public getWorldDirection(target = new Vector3()): Vector3 {
		return target.fromRoblox(this.getLocalCFrame().LookVector);
	}

	protected onChildAdded(child: Object3D): void {
		if (child.instance && this.instance) {
			child.instance.Parent = this.instance;
		}
	}

	public getLocalCFrame(): CFrame {
		const pos = this.position.toRoblox();
		if (this.lookAtTarget) {
			return CFrame.lookAt(pos, this.lookAtTarget.toRoblox());
		}

		const eulerChanged =
			this.rotation.x !== this.lastEuler.x ||
			this.rotation.y !== this.lastEuler.y ||
			this.rotation.z !== this.lastEuler.z;

		const quatChanged =
			this.quaternion.x !== this.lastQuat.x ||
			this.quaternion.y !== this.lastQuat.y ||
			this.quaternion.z !== this.lastQuat.z ||
			this.quaternion.w !== this.lastQuat.w;

		if (eulerChanged) {
			this.quaternion.setFromEuler(this.rotation);
		} else if (quatChanged) {
			this.rotation.setFromCFrame(this.quaternion.toCFrame());
		}

		this.lastEuler.copy(this.rotation);
		this.lastQuat.copy(this.quaternion);

		return new CFrame(pos).mul(this.quaternion.toCFrame());
	}

	public updateMatrixWorld(parentCFrame = new CFrame(), parentScale = new Vector3(1, 1, 1)): void {
		let worldCFrame: CFrame;
		if (this.physicsControlled && this.instance && this.instance.IsA("BasePart")) {
			worldCFrame = this.instance.CFrame;
		} else {
			worldCFrame = parentCFrame.mul(this.getLocalCFrame());
		}

		const worldScale = new Vector3(
			parentScale.x * this.scale.x,
			parentScale.y * this.scale.y,
			parentScale.z * this.scale.z,
		);

		this.syncInstance(worldCFrame, worldScale);

		for (const child of this.children) {
			child.updateMatrixWorld(worldCFrame, worldScale);
		}
	}

	public updateWorldTransform(parentCFrame?: CFrame, parentScale?: Vector3): void {
		this.updateMatrixWorld(parentCFrame, parentScale);
	}

	protected syncInstance(_worldCFrame: CFrame, _worldScale: Vector3): void {}
}