import { RbxColor3, rbxColor3New } from "../internal/rbx";

export type ColorRepresentation = number | Color | RbxColor3;

export class Color {
	public r = 1;
	public g = 1;
	public b = 1;

	constructor(color?: ColorRepresentation) {
		if (color !== undefined) {
			this.set(color);
		}
	}

	public set(value: ColorRepresentation): this {
		if (typeIs(value, "number")) {
			return this.setHex(value);
		} else if (typeIs(value, "Color3")) {
			this.r = value.R;
			this.g = value.G;
			this.b = value.B;
			return this;
		} else {
			this.r = value.r;
			this.g = value.g;
			this.b = value.b;
			return this;
		}
	}

	public setHex(hex: number): this {
		this.r = ((hex >> 16) & 0xff) / 255;
		this.g = ((hex >> 8) & 0xff) / 255;
		this.b = (hex & 0xff) / 255;
		return this;
	}

	public setRGB(r: number, g: number, b: number): this {
		this.r = r;
		this.g = g;
		this.b = b;
		return this;
	}

	public toRoblox(): RbxColor3 {
		return rbxColor3New(
			math.clamp(this.r, 0, 1),
			math.clamp(this.g, 0, 1),
			math.clamp(this.b, 0, 1),
		);
	}

	public clone(): Color {
		return new Color().setRGB(this.r, this.g, this.b);
	}
}