export class Euler {
	constructor(public x = 0, public y = 0, public z = 0, public order = "XYZ") {}

	public set(x: number, y: number, z: number, order = this.order): this {
		this.x = x;
		this.y = y;
		this.z = z;
		this.order = order;
		return this;
	}

	public copy(e: Euler): this {
		this.x = e.x;
		this.y = e.y;
		this.z = e.z;
		this.order = e.order;
		return this;
	}

	public setFromCFrame(cf: CFrame): this {
		const [rx, ry, rz] = cf.ToEulerAnglesXYZ();
		this.x = rx;
		this.y = ry;
		this.z = rz;
		return this;
	}

	public toCFrame(): CFrame {
		return CFrame.Angles(this.x, this.y, this.z);
	}

	public clone(): Euler {
		return new Euler(this.x, this.y, this.z, this.order);
	}
}