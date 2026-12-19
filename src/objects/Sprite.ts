import { Object3D } from "../core/Object3D";
import { SpriteMaterial } from "../materials/Materials";
import { Vector3 } from "../math/Vector3";
import { rbxVec3 } from "../internal/rbx";

export class Sprite extends Object3D {
	public declare instance: Part;
	public readonly billboard: BillboardGui;
	public readonly imageLabel: ImageLabel;

	constructor(public material: SpriteMaterial = new SpriteMaterial()) {
		super();

		const anchor = new Instance("Part");
		anchor.Name = "ThreeSprite";
		anchor.Anchored = true;
		anchor.CanCollide = false;
		anchor.Transparency = 1;
		anchor.Size = rbxVec3(0.2, 0.2, 0.2);

		const gui = new Instance("BillboardGui");
		gui.Adornee = anchor;
		gui.AlwaysOnTop = false;
		gui.Size = new UDim2(1, 0, 1, 0);
		gui.Parent = anchor;

		const img = new Instance("ImageLabel");
		img.Size = new UDim2(1, 0, 1, 0);
		img.BackgroundTransparency = 1;
		img.ScaleType = Enum.ScaleType.Stretch;
		img.Parent = gui;

		this.instance = anchor;
		this.billboard = gui;
		this.imageLabel = img;
		this.syncSpriteVisuals(new Vector3(1, 1, 1));
	}

	private syncSpriteVisuals(worldScale: Vector3): void {
		this.billboard.Enabled = this.visible;
		this.billboard.Size = new UDim2(worldScale.x, 0, worldScale.y, 0);
		this.imageLabel.ImageColor3 = this.material.color.toRoblox();
		this.imageLabel.ImageTransparency = this.visible
			? this.material.transparent
				? 1 - this.material.opacity
				: 0
			: 1;

		const tex = this.material.map;
		if (tex) {
			this.imageLabel.ImageContent = tex.toContent();
			// Map Three.js bottom-up UV repeat/offset to Roblox top-down ImageRectSize/Offset
			const rectW = tex.imageWidth * tex.repeat.x;
			const rectH = tex.imageHeight * tex.repeat.y;
			const offsetX = tex.offset.x * tex.imageWidth;
			const offsetY = (1 - tex.offset.y - tex.repeat.y) * tex.imageHeight;
			this.imageLabel.ImageRectSize = new Vector2(rectW, rectH);
			this.imageLabel.ImageRectOffset = new Vector2(offsetX, offsetY);
		} else {
			this.imageLabel.ImageContent = Content.none;
		}
	}

	protected override syncInstance(worldCFrame: CFrame, worldScale: Vector3): void {
		this.instance.CFrame = worldCFrame;
		this.syncSpriteVisuals(worldScale);
	}
}