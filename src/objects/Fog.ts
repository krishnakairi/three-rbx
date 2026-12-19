import { Color, ColorRepresentation } from "../math/Color";

export class Fog {
	public color: Color;

	constructor(color: ColorRepresentation, public near = 1, public far = 1000) {
		this.color = new Color(color);
	}
}

export class FogExp2 {
	public color: Color;

	constructor(color: ColorRepresentation, public density = 0.00025) {
		this.color = new Color(color);
	}
}