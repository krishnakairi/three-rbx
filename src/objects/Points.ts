import { Object3D } from "../core/Object3D";
import { BufferGeometry } from "../geometries/Geometries";
import { PointsMaterial } from "../materials/Materials";
import { rbxVec3 } from "../internal/rbx";

export class Points extends Object3D {
	public declare instance: Folder;
	private dots: Part[] = [];

	constructor(public geometry: BufferGeometry, public material: PointsMaterial) {
		super();
		const folder = new Instance("Folder");
		folder.Name = "ThreePoints";
		this.instance = folder;
		this.rebuildDots();
	}

	private rebuildDots(): void {
		const posAttr = this.geometry.getAttribute("position");
		const count = posAttr ? posAttr.getCount() : 0;

		while (this.dots.size() < count) {
			const dot = new Instance("Part");
			dot.Anchored = true;
			dot.CanCollide = false;
			dot.CastShadow = false;
			dot.Shape = Enum.PartType.Ball;
			dot.Material = Enum.Material.Neon;
			dot.Parent = this.instance;
			this.dots.push(dot);
		}
		while (this.dots.size() > count) {
			const removed = this.dots.pop();
			removed?.Destroy();
		}
	}

	protected override syncInstance(worldCFrame: CFrame): void {
		this.rebuildDots();
		const posAttr = this.geometry.getAttribute("position");
		if (!posAttr) return;

		const size = this.material.size;
		const color = this.material.color.toRoblox();
		const trans = this.visible ? (this.material.transparent ? 1 - this.material.opacity : 0) : 1;

		for (let i = 0; i < this.dots.size(); i++) {
			const dot = this.dots[i];
			const localPos = rbxVec3(posAttr.getX(i), posAttr.getY(i), posAttr.getZ(i));
			dot.CFrame = new CFrame(worldCFrame.PointToWorldSpace(localPos));
			dot.Size = rbxVec3(size, size, size);
			dot.Color = color;
			dot.Transparency = trans;
		}
	}
}