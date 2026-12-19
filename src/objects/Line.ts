import { Object3D } from "../core/Object3D";
import { BufferGeometry } from "../geometries/Geometries";
import { LineBasicMaterial } from "../materials/Materials";
import { rbxVec3 } from "../internal/rbx";

export class Line extends Object3D {
	public declare instance: Folder;
	private segments: Part[] = [];

	constructor(public geometry: BufferGeometry, public material: LineBasicMaterial, public thickness = 0.2) {
		super();
		const folder = new Instance("Folder");
		folder.Name = "ThreeLine";
		this.instance = folder;
	}

	protected override syncInstance(worldCFrame: CFrame): void {
		const posAttr = this.geometry.getAttribute("position");
		const count = posAttr ? posAttr.getCount() : 0;
		const segCount = math.max(0, count - 1);

		while (this.segments.size() < segCount) {
			const seg = new Instance("Part");
			seg.Anchored = true;
			seg.CanCollide = false;
			seg.CastShadow = false;
			seg.Material = Enum.Material.Neon;
			seg.Parent = this.instance;
			this.segments.push(seg);
		}
		while (this.segments.size() > segCount) {
			const removed = this.segments.pop();
			removed?.Destroy();
		}

		if (!posAttr) return;
		const color = this.material.color.toRoblox();
		const trans = this.visible ? (this.material.transparent ? 1 - this.material.opacity : 0) : 1;

		for (let i = 0; i < segCount; i++) {
			const a = worldCFrame.PointToWorldSpace(
				rbxVec3(posAttr.getX(i), posAttr.getY(i), posAttr.getZ(i)),
			);
			const b = worldCFrame.PointToWorldSpace(
				rbxVec3(posAttr.getX(i + 1), posAttr.getY(i + 1), posAttr.getZ(i + 1)),
			);
			const dist = b.sub(a).Magnitude;
			const seg = this.segments[i];
			seg.Color = color;
			seg.Transparency = trans;
			if (dist > 0.001) {
				seg.Size = rbxVec3(this.thickness, this.thickness, dist);
				seg.CFrame = CFrame.lookAt(a.add(b).mul(0.5), b);
			}
		}
	}
}