import { Lighting } from "@rbxts/services";
import { Object3D } from "../core/Object3D";
import { Color, ColorRepresentation } from "../math/Color";
import { RbxPointLight, RbxSpotLight, rbxVec3 } from "../internal/rbx";

export class AmbientLight extends Object3D {
	public color: Color;

	constructor(color: ColorRepresentation = 0xffffff, public intensity = 1) {
		super();
		this.color = new Color(color);
	}

	protected override syncInstance(): void {
		const c = this.color.toRoblox();
		Lighting.Ambient = c;
		Lighting.OutdoorAmbient = c;
		Lighting.EnvironmentDiffuseScale = math.clamp(this.intensity, 0, 1);
	}
}

export class HemisphereLight extends Object3D {
	public color: Color;
	public groundColor: Color;

	constructor(
		skyColor: ColorRepresentation = 0xffffff,
		groundColor: ColorRepresentation = 0x444444,
		public intensity = 1,
	) {
		super();
		this.color = new Color(skyColor);
		this.groundColor = new Color(groundColor);
	}

	protected override syncInstance(): void {
		Lighting.ColorShift_Top = this.color.toRoblox();
		Lighting.ColorShift_Bottom = this.groundColor.toRoblox();
		Lighting.EnvironmentSpecularScale = math.clamp(this.intensity, 0, 1);
	}
}

export class DirectionalLight extends Object3D {
	public color: Color;

	constructor(color: ColorRepresentation = 0xffffff, public intensity = 1) {
		super();
		this.color = new Color(color);
	}

	protected override syncInstance(): void {
		Lighting.GlobalShadows = this.castShadow;
		Lighting.Brightness = this.intensity;
		Lighting.ColorShift_Top = this.color.toRoblox();
		const elevation = math.atan2(
			this.position.y,
			math.max(math.sqrt(this.position.x * this.position.x + this.position.z * this.position.z), 0.1),
		);
		Lighting.ClockTime = math.clamp(6 + (math.deg(elevation) / 180) * 12, 0, 23.9);
	}
}

export class PointLight extends Object3D {
	public declare instance: Part;
	public color: Color;
	private rbxLight: RbxPointLight;

	constructor(
		color: ColorRepresentation = 0xffffff,
		public intensity = 1,
		public distance = 16,
		public decay = 0,
	) {
		super();
		this.color = new Color(color);

		const holder = new Instance("Part");
		holder.Name = "ThreePointLight";
		holder.Anchored = true;
		holder.CanCollide = false;
		holder.Transparency = 1;
		holder.Size = rbxVec3(0.2, 0.2, 0.2);

		const light = new Instance("PointLight");
		light.Shadows = true;
		light.Parent = holder;

		this.instance = holder;
		this.rbxLight = light;
	}

	protected override syncInstance(worldCFrame: CFrame): void {
		this.instance.CFrame = worldCFrame;
		this.rbxLight.Color = this.color.toRoblox();
		this.rbxLight.Brightness = this.intensity;
		this.rbxLight.Range = math.clamp(this.distance, 0, 60);
		this.rbxLight.Shadows = this.castShadow;
		this.rbxLight.Enabled = this.visible;
	}
}

export class SpotLight extends Object3D {
	public declare instance: Part;
	public color: Color;
	public target = new Object3D();
	private rbxSpot: RbxSpotLight;

	constructor(
		color: ColorRepresentation = 0xffffff,
		public intensity = 1,
		public distance = 40,
		public angle = math.pi / 4,
		public penumbra = 0.2,
		public decay = 0,
	) {
		super();
		this.color = new Color(color);

		const holder = new Instance("Part");
		holder.Name = "ThreeSpotLight";
		holder.Anchored = true;
		holder.CanCollide = false;
		holder.Transparency = 1;
		holder.Size = rbxVec3(0.2, 0.2, 0.2);

		const spot = new Instance("SpotLight");
		spot.Face = Enum.NormalId.Front;
		spot.Shadows = true;
		spot.Parent = holder;

		this.instance = holder;
		this.rbxSpot = spot;
	}

	protected override syncInstance(): void {
		const pos = this.position.toRoblox();
		const targetPos = this.target.position.toRoblox();
		if (pos.sub(targetPos).Magnitude > 0.01) {
			this.instance.CFrame = CFrame.lookAt(pos, targetPos);
		} else {
			this.instance.CFrame = this.getLocalCFrame();
		}
		this.rbxSpot.Color = this.color.toRoblox();
		this.rbxSpot.Brightness = this.intensity;
		this.rbxSpot.Range = math.clamp(this.distance, 0, 60);
		this.rbxSpot.Angle = math.clamp(math.deg(this.angle) * 2, 10, 180);
		this.rbxSpot.Shadows = this.castShadow;
		this.rbxSpot.Enabled = this.visible;
	}
}