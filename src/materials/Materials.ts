import { Color, ColorRepresentation } from "../math/Color";
import { Texture } from "../textures/Texture";

export interface MaterialParameters {
	color?: ColorRepresentation;
	opacity?: number;
	transparent?: boolean;
	robloxMaterial?: Enum.Material;
	castShadow?: boolean;
	canCollide?: boolean;
	map?: Texture;
}

export class Material {
	public color: Color;
	public opacity: number;
	public transparent: boolean;
	public robloxMaterial: Enum.Material;
	public castShadow: boolean;
	public canCollide: boolean;
	public map?: Texture;

	constructor(params: MaterialParameters = {}) {
		this.color = new Color(params.color ?? 0xffffff);
		this.opacity = params.opacity ?? 1;
		this.transparent = params.transparent ?? false;
		this.robloxMaterial = params.robloxMaterial ?? Enum.Material.SmoothPlastic;
		this.castShadow = params.castShadow ?? true;
		this.canCollide = params.canCollide ?? false;
		this.map = params.map;
	}
}

export class MeshBasicMaterial extends Material {
	constructor(params: MaterialParameters = {}) {
		super({ robloxMaterial: Enum.Material.Neon, ...params });
	}
}

export class MeshLambertMaterial extends Material {
	constructor(params: MaterialParameters = {}) {
		super({ robloxMaterial: Enum.Material.Plastic, ...params });
	}
}

export class MeshPhongMaterial extends Material {
	public shininess: number;

	constructor(params: MaterialParameters & { shininess?: number } = {}) {
		super({ robloxMaterial: Enum.Material.SmoothPlastic, ...params });
		this.shininess = params.shininess ?? 30;
	}
}

export class MeshStandardMaterial extends Material {
	public roughness: number;
	public metalness: number;
	public emissive: Color;
	public emissiveIntensity: number;

	constructor(
		params: MaterialParameters & {
			roughness?: number;
			metalness?: number;
			emissive?: ColorRepresentation;
			emissiveIntensity?: number;
		} = {},
	) {
		super(params);
		this.roughness = params.roughness ?? 0.5;
		this.metalness = params.metalness ?? 0;
		this.emissive = new Color(params.emissive ?? 0x000000);
		this.emissiveIntensity = params.emissiveIntensity ?? 0;

		if (!params.robloxMaterial) {
			if (this.emissiveIntensity > 0.4) {
				this.robloxMaterial = Enum.Material.Neon;
			} else if (this.metalness >= 0.6) {
				this.robloxMaterial = Enum.Material.Metal;
			} else if (this.roughness >= 0.85) {
				this.robloxMaterial = Enum.Material.Concrete;
			} else {
				this.robloxMaterial = Enum.Material.SmoothPlastic;
			}
		}
	}
}

export class SpriteMaterial extends Material {
	constructor(params: MaterialParameters = {}) {
		super({ transparent: true, castShadow: false, canCollide: false, ...params });
	}
}

export class LineBasicMaterial extends Material {
	constructor(params: MaterialParameters = {}) {
		super({ robloxMaterial: Enum.Material.Neon, canCollide: false, castShadow: false, ...params });
	}
}

export class PointsMaterial extends Material {
	public size: number;

	constructor(params: MaterialParameters & { size?: number } = {}) {
		super({ robloxMaterial: Enum.Material.Neon, canCollide: false, castShadow: false, ...params });
		this.size = params.size ?? 0.25;
	}
}