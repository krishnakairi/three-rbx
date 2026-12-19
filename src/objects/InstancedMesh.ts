import { Object3D } from "../core/Object3D";
import { BufferGeometry } from "../geometries/Geometries";
import { Material } from "../materials/Materials";
import { Matrix4 } from "../math/Matrix4";
import { Color } from "../math/Color";
import { rbxVec3 } from "../internal/rbx";

export class InstancedMesh extends Object3D {
	public declare instance: Folder;
	public instanceMatrix = { needsUpdate: false };
	public instanceColor = { needsUpdate: false };
	private pool: Part[] = [];

	constructor(
		public geometry: BufferGeometry,
		public material: Material,
		public count: number,
	) {
		super();
		const folder = new Instance("Folder");
		folder.Name = "ThreeInstancedMesh";
		this.instance = folder;

		for (let i = 0; i < count; i++) {
			const part = new Instance("Part");
			part.Anchored = true;
			part.CanCollide = material.canCollide;
			part.CastShadow = material.castShadow;
			part.Shape = geometry.shape;
			part.Size = geometry.baseSize;
			part.Color = material.color.toRoblox();
			part.Material = material.robloxMaterial;
			part.Transparency = material.transparent ? 1 - material.opacity : 0;
			part.TopSurface = Enum.SurfaceType.Smooth;
			part.BottomSurface = Enum.SurfaceType.Smooth;
			part.Parent = folder;
			this.pool.push(part);
		}
	}

	public setMatrixAt(index: number, matrix: Matrix4): void {
		const part = this.pool[index];
		if (!part) return;
		part.CFrame = matrix.cframe.mul(this.geometry.localOffset);
		part.Size = rbxVec3(
			this.geometry.baseSize.X * matrix.scale.x,
			this.geometry.baseSize.Y * matrix.scale.y,
			this.geometry.baseSize.Z * matrix.scale.z,
		);
	}

	public setColorAt(index: number, color: Color): void {
		const part = this.pool[index];
		if (!part) return;
		part.Color = color.toRoblox();
	}
}