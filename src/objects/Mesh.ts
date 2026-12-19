import { Object3D } from "../core/Object3D";
import { BufferGeometry } from "../geometries/Geometries";
import { Material, MeshStandardMaterial } from "../materials/Materials";
import { Vector3 } from "../math/Vector3";
import { rbxVec3 } from "../internal/rbx";

export class Mesh extends Object3D {
	public declare instance: BasePart;
	public collisionOverride?: boolean;
	private torusSegments: Part[] = [];
	private textureInstances: Texture[] = [];

	constructor(public geometry: BufferGeometry, public material: Material) {
		super();

		if (geometry.isWedge) {
			const wedge = new Instance("WedgePart");
			wedge.Anchored = true;
			this.instance = wedge;
		} else {
			const part = new Instance("Part");
			part.Anchored = true;
			part.Shape = geometry.shape;
			part.TopSurface = Enum.SurfaceType.Smooth;
			part.BottomSurface = Enum.SurfaceType.Smooth;
			this.instance = part;
		}

		if (geometry.isTorus) {
			this.instance.Transparency = 1;
			this.instance.CanCollide = false;
			this.buildTorusRings();
		}

		this.applyMaterial();
	}

	private buildTorusRings(): void {
		const segments = 16;
		const r = this.geometry.torusRadius;
		const tube = this.geometry.torusTube;
		const segLen = (2 * math.pi * r) / segments + tube * 0.4;

		for (let i = 0; i < segments; i++) {
			const seg = new Instance("Part");
			seg.Anchored = true;
			seg.CanCollide = false;
			seg.TopSurface = Enum.SurfaceType.Smooth;
			seg.BottomSurface = Enum.SurfaceType.Smooth;
			seg.Size = rbxVec3(tube * 2, segLen, tube * 2);
			seg.Parent = this.instance;
			this.torusSegments.push(seg);
		}
	}

	private syncTorusRings(worldCFrame: CFrame): void {
		const segments = this.torusSegments.size();
		const r = this.geometry.torusRadius;
		for (let i = 0; i < segments; i++) {
			const angle = (i / segments) * math.pi * 2;
			const seg = this.torusSegments[i];
			const localCFrame = new CFrame(math.cos(angle) * r, math.sin(angle) * r, 0).mul(
				CFrame.Angles(0, 0, angle),
			);
			seg.CFrame = worldCFrame.mul(localCFrame);
			seg.Color = this.instance.Color;
			seg.Material = this.instance.Material;
			seg.Transparency = this.visible ? (this.material.transparent ? 1 - this.material.opacity : 0) : 1;
		}
	}

	public applyMaterial(): void {
		const part = this.instance;
		let targetColor = this.material.color.toRoblox();
		if (this.material instanceof MeshStandardMaterial && this.material.emissiveIntensity > 0) {
			targetColor = targetColor.Lerp(
				this.material.emissive.toRoblox(),
				math.clamp(this.material.emissiveIntensity * 0.5, 0, 1),
			);
		}

		part.Color = targetColor;
		part.Material = this.material.robloxMaterial;
		part.CastShadow = this.castShadow && this.material.castShadow;
		part.CanCollide = this.collisionOverride ?? this.material.canCollide;

		if (this.geometry.isTorus) {
			part.Transparency = 1;
		} else if (!this.visible) {
			part.Transparency = 1;
		} else {
			part.Transparency = this.material.transparent ? 1 - this.material.opacity : 0;
		}

		const map = this.material.map;
		if (!map) {
			for (const texture of this.textureInstances) texture.Destroy();
			this.textureInstances.clear();
			return;
		}

		if (this.textureInstances.size() === 0) {
			const faces = [
				Enum.NormalId.Top,
				Enum.NormalId.Bottom,
				Enum.NormalId.Front,
				Enum.NormalId.Back,
				Enum.NormalId.Left,
				Enum.NormalId.Right,
			];
			for (const face of faces) {
				const tex = new Instance("Texture");
				tex.Face = face;
				tex.Parent = part;
				this.textureInstances.push(tex);
			}
		}

		const content = map.toContent();
		for (const texture of this.textureInstances) {
			texture.ColorMapContent = content;
			texture.StudsPerTileU = 4 / math.max(map.repeat.x, 0.01);
			texture.StudsPerTileV = 4 / math.max(map.repeat.y, 0.01);
			texture.OffsetStudsU = map.offset.x * texture.StudsPerTileU;
			texture.OffsetStudsV = map.offset.y * texture.StudsPerTileV;
			texture.Transparency = part.Transparency;
		}
	}

	protected override syncInstance(worldCFrame: CFrame, worldScale: Vector3): void {
		const base = this.geometry.baseSize;
		if (!this.physicsControlled) {
			this.instance.Size = rbxVec3(
				base.X * worldScale.x,
				base.Y * worldScale.y,
				base.Z * worldScale.z,
			);
			this.instance.CFrame = worldCFrame.mul(this.geometry.localOffset);
		} else {
			this.position.fromRoblox(this.instance.Position);
			this.quaternion.setFromCFrame(this.instance.CFrame);
			this.rotation.setFromCFrame(this.instance.CFrame);
		}

		this.applyMaterial();
		if (this.geometry.isTorus) {
			this.syncTorusRings(worldCFrame);
		}
	}
}