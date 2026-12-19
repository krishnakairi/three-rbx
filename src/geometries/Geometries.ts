import { RbxVector3, rbxVec3 } from "../internal/rbx";

export class Float32BufferAttribute {
	public needsUpdate = false;

	constructor(public array: number[], public itemSize: number) {}

	public getCount(): number {
		return math.floor(this.array.size() / this.itemSize);
	}

	public getX(index: number): number {
		return this.array[index * this.itemSize] ?? 0;
	}

	public getY(index: number): number {
		return this.array[index * this.itemSize + 1] ?? 0;
	}

	public getZ(index: number): number {
		return this.array[index * this.itemSize + 2] ?? 0;
	}

	public setXYZ(index: number, x: number, y: number, z: number): void {
		const i = index * this.itemSize;
		this.array[i] = x;
		this.array[i + 1] = y;
		this.array[i + 2] = z;
	}
}

export class BufferGeometry {
	public shape: Enum.PartType = Enum.PartType.Block;
	public baseSize: RbxVector3 = rbxVec3(1, 1, 1);
	public localOffset: CFrame = new CFrame();
	public isWedge = false;
	public isTorus = false;
	public torusRadius = 1;
	public torusTube = 0.25;

	public attributes = new Map<string, Float32BufferAttribute>();

	public setAttribute(name: string, attribute: Float32BufferAttribute): this {
		this.attributes.set(name, attribute);
		return this;
	}

	public getAttribute(name: string): Float32BufferAttribute | undefined {
		return this.attributes.get(name);
	}
}

export class BoxGeometry extends BufferGeometry {
	constructor(width = 1, height = 1, depth = 1) {
		super();
		this.shape = Enum.PartType.Block;
		this.baseSize = rbxVec3(width, height, depth);
	}
}

export class SphereGeometry extends BufferGeometry {
	constructor(radius = 1) {
		super();
		this.shape = Enum.PartType.Ball;
		const d = radius * 2;
		this.baseSize = rbxVec3(d, d, d);
	}
}

export class CylinderGeometry extends BufferGeometry {
	constructor(radiusTop = 1, radiusBottom = 1, height = 1) {
		super();
		this.shape = Enum.PartType.Cylinder;
		this.localOffset = CFrame.Angles(0, 0, math.pi / 2);
		const diameter = math.max(radiusTop, radiusBottom) * 2;
		this.baseSize = rbxVec3(height, diameter, diameter);
	}
}

export class ConeGeometry extends BufferGeometry {
	constructor(radius = 1, height = 1) {
		super();
		this.isWedge = true;
		this.baseSize = rbxVec3(radius * 2, height, radius * 2);
	}
}

export class PlaneGeometry extends BufferGeometry {
	constructor(width = 1, height = 1) {
		super();
		this.shape = Enum.PartType.Block;
		this.baseSize = rbxVec3(width, height, 0.05);
	}
}

export class TorusGeometry extends BufferGeometry {
	constructor(radius = 1, tube = 0.25) {
		super();
		this.isTorus = true;
		this.torusRadius = radius;
		this.torusTube = tube;
		const outer = (radius + tube) * 2;
		this.baseSize = rbxVec3(outer, outer, tube * 2);
	}
}