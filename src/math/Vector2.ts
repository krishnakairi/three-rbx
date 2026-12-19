export class Vector2 {
	constructor(public x = 0, public y = 0) {}

	public set(x: number, y: number): this {
		this.x = x;
		this.y = y;
		return this;
	}

	public copy(v: Vector2): this {
		this.x = v.x;
		this.y = v.y;
		return this;
	}

	public add(v: Vector2): this {
		this.x += v.x;
		this.y += v.y;
		return this;
	}

	public sub(v: Vector2): this {
		this.x -= v.x;
		this.y -= v.y;
		return this;
	}

	public multiplyScalar(s: number): this {
		this.x *= s;
		this.y *= s;
		return this;
	}

	public length(): number {
		return math.sqrt(this.x * this.x + this.y * this.y);
	}

	public normalize(): this {
		const len = this.length();
		if (len > 0) {
			this.x /= len;
			this.y /= len;
		}
		return this;
	}

	public clone(): Vector2 {
		return new Vector2(this.x, this.y);
	}
}