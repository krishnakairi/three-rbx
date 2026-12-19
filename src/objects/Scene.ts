import { Lighting, Workspace } from "@rbxts/services";
import { Object3D } from "../core/Object3D";
import { Color, ColorRepresentation } from "../math/Color";
import { Fog, FogExp2 } from "./Fog";

export class Scene extends Object3D {
	public declare instance: Folder;
	public background?: Color;
	public fog?: Fog | FogExp2;

	constructor(name = "ThreeScene") {
		super();
		const folder = new Instance("Folder");
		folder.Name = name;
		folder.Parent = Workspace;
		this.instance = folder;
	}

	public setBackground(color: ColorRepresentation): this {
		this.background = new Color(color);
		return this;
	}

	public syncEnvironment(): void {
		if (this.background) {
			Lighting.FogColor = this.background.toRoblox();
		}
		if (this.fog instanceof Fog) {
			Lighting.FogColor = this.fog.color.toRoblox();
			Lighting.FogStart = this.fog.near;
			Lighting.FogEnd = this.fog.far;
		} else if (this.fog instanceof FogExp2) {
			Lighting.FogColor = this.fog.color.toRoblox();
			Lighting.FogStart = 12;
			Lighting.FogEnd = math.clamp(1.2 / math.max(this.fog.density, 0.0005), 30, 2000);
		}
	}

	public dispose(): void {
		this.instance.Destroy();
	}
}