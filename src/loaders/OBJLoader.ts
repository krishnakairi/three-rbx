import { Group } from "../objects/Group";
import { Mesh } from "../objects/Mesh";
import { BoxGeometry, BufferGeometry, Float32BufferAttribute } from "../geometries/Geometries";
import { MeshStandardMaterial } from "../materials/Materials";
import { rbxVec3 } from "../internal/rbx";

export class OBJLoader {
	public parse(text: string): Group {
		const group = new Group("OBJModel");
		const vertices: number[][] = [];
		const faces: number[][] = [];

		for (const [line] of string.gmatch(text, "[^\r\n]+")) {
			if (!typeIs(line, "string")) continue;
			const [vx, vy, vz] = string.match(line, "^v%s+([%-%d%.eE]+)%s+([%-%d%.eE]+)%s+([%-%d%.eE]+)");
			if (vx !== undefined && vy !== undefined && vz !== undefined) {
				const x = tonumber(vx);
				const y = tonumber(vy);
				const z = tonumber(vz);
				if (x !== undefined && y !== undefined && z !== undefined) {
					vertices.push([x, y, z]);
				} else {
					warn(`OBJLoader: Invalid vertex: ${line}`);
				}
				continue;
			}

			const [f1, f2, f3] = string.match(line, "^f%s+(%d+)[^%s]*%s+(%d+)[^%s]*%s+(%d+)");
			if (f1 !== undefined && f2 !== undefined && f3 !== undefined) {
				const i1 = (tonumber(f1) ?? 1) - 1;
				const i2 = (tonumber(f2) ?? 1) - 1;
				const i3 = (tonumber(f3) ?? 1) - 1;
				faces.push([i1, i2, i3]);
			}
		}

		if (vertices.size() === 0) return group;

		// Compute bounding box and assemble triangle proxy wedges/struts for Roblox
		let minX = math.huge, minY = math.huge, minZ = math.huge;
		let maxX = -math.huge, maxY = -math.huge, maxZ = -math.huge;
		const flatPositions: number[] = [];

		for (const v of vertices) {
			minX = math.min(minX, v[0]);
			minY = math.min(minY, v[1]);
			minZ = math.min(minZ, v[2]);
			maxX = math.max(maxX, v[0]);
			maxY = math.max(maxY, v[1]);
			maxZ = math.max(maxZ, v[2]);
		}

		for (const f of faces) {
			const a = vertices[f[0]];
			const b = vertices[f[1]];
			const c = vertices[f[2]];
			if (!a || !b || !c) {
				warn("OBJLoader: Face references a missing vertex");
				continue;
			}
			flatPositions.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]);
		}

		const hullGeo = new BoxGeometry(
			math.max(0.2, maxX - minX),
			math.max(0.2, maxY - minY),
			math.max(0.2, maxZ - minZ),
		);
		hullGeo.setAttribute("position", new Float32BufferAttribute(flatPositions, 3));

		const hullMesh = new Mesh(
			hullGeo,
			new MeshStandardMaterial({ color: 0x38bdf8, metalness: 0.75, canCollide: false }),
		);
		hullMesh.position.set((minX + maxX) * 0.5, (minY + maxY) * 0.5, (minZ + maxZ) * 0.5);
		group.add(hullMesh);

		// Add crisp neon wireframe edge parts from OBJ faces
		for (const f of faces) {
			const a = vertices[f[0]];
			const b = vertices[f[1]];
			if (!a || !b || !vertices[f[2]]) continue;
			const va = rbxVec3(a[0], a[1], a[2]);
			const vb = rbxVec3(b[0], b[1], b[2]);
			const len = vb.sub(va).Magnitude;
			if (len > 0.05) {
				const edgeGeo = new BufferGeometry();
				edgeGeo.baseSize = rbxVec3(0.08, 0.08, len);
				const edgeMesh = new Mesh(
					edgeGeo,
					new MeshStandardMaterial({
						color: 0x00ffaa,
						emissive: 0x00ffaa,
						emissiveIntensity: 0.9,
						canCollide: false,
					}),
				);
				const mid = va.add(vb).mul(0.5);
				edgeMesh.position.set(mid.X, mid.Y, mid.Z);
				edgeMesh.lookAt(vb.X, vb.Y, vb.Z);
				group.add(edgeMesh);
			}
		}

		return group;
	}
}