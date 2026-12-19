export interface Vec3Like {
	x: number;
	y: number;
	z: number;
	set(x: number, y: number, z: number): unknown;
	copy(v: Vec3Like): unknown;
	add(v: Vec3Like): unknown;
	sub(v: Vec3Like): unknown;
	multiplyScalar(s: number): unknown;
	normalize(): unknown;
	lengthSq(): number;
	length(): number;
	distanceTo(v: Vec3Like): number;
	clone(): Vec3Like;
}

export interface Object3DLike {
	name: string;
	position: Vec3Like;
	rotation: { x: number; y: number; z: number; set(x: number, y: number, z: number): unknown };
	scale: Vec3Like;
	visible: boolean;
	add(...objects: Object3DLike[]): unknown;
	lookAt(x: number, y: number, z: number): void;
}

export interface TextureLike {
	repeat: { set(x: number, y: number): unknown };
	offset: { set(x: number, y: number): unknown };
}

export interface SpriteLike extends Object3DLike {
	material: { map?: TextureLike };
}

export interface MeshLike extends Object3DLike {
	geometry: unknown;
}

export interface SceneLike extends Object3DLike {
	background?: unknown;
	fog?: unknown;
	dispose?(): void;
}

export interface CameraLike extends Object3DLike {
	left?: number;
	right?: number;
	top?: number;
	bottom?: number;
	aspect?: number;
	updateProjectionMatrix(): void;
}

export interface InstancedMeshLike extends Object3DLike {
	instanceMatrix: { needsUpdate: boolean };
	instanceColor: { needsUpdate: boolean } | null;
	setMatrixAt(index: number, matrix: unknown): void;
	setColorAt(index: number, color: unknown): void;
}

export interface Float32AttrLike {
	needsUpdate: boolean;
	getX(i: number): number;
	getY(i: number): number;
	getZ(i: number): number;
	setXYZ(i: number, x: number, y: number, z: number): void;
}

export interface ThreeAPI {
	ACESFilmicToneMapping: number;
	MathUtils: { randFloat(low: number, high: number): number };
	Vector3: new (x?: number, y?: number, z?: number) => Vec3Like;
	Quaternion: new () => unknown;
	Matrix4: new () => { compose(pos: Vec3Like, quat: unknown, scale: Vec3Like): unknown };
	Color: new (hex?: number) => unknown;
	Clock: new () => { getDelta(): number; getElapsedTime(): number };
	Scene: new () => SceneLike;
	FogExp2: new (color: number, density: number) => unknown;
	Group: new () => Object3DLike;
	PerspectiveCamera: new (fov?: number, aspect?: number, near?: number, far?: number) => CameraLike;
	OrthographicCamera: new (l: number, r: number, t: number, b: number, near?: number, far?: number) => CameraLike;
	AmbientLight: new (color?: number, intensity?: number) => Object3DLike;
	DirectionalLight: new (color?: number, intensity?: number) => Object3DLike;
	PointLight: new (color?: number, intensity?: number, distance?: number, decay?: number) => Object3DLike;
	TextureLoader: new () => { load(url: string): TextureLike };
	BufferGeometry: new () => { setAttribute(name: string, attr: Float32AttrLike): unknown };
	Float32BufferAttribute: new (array: number[], itemSize: number) => Float32AttrLike;
	BoxGeometry: new (w?: number, h?: number, d?: number) => unknown;
	SphereGeometry: new (r?: number) => unknown;
	CylinderGeometry: new (rt?: number, rb?: number, h?: number) => unknown;
	MeshBasicMaterial: new (params: { color?: number; transparent?: boolean; opacity?: number }) => unknown;
	MeshStandardMaterial: new (params: {
		color?: number;
		roughness?: number;
		metalness?: number;
		emissive?: number;
		emissiveIntensity?: number;
	}) => unknown;
	SpriteMaterial: new (params: { map?: TextureLike; color?: number; transparent?: boolean }) => { map?: TextureLike };
	LineBasicMaterial: new (params: { color?: number }) => unknown;
	PointsMaterial: new (params: { color?: number; size?: number }) => unknown;
	Mesh: new (geo: unknown, mat: unknown) => MeshLike;
	Sprite: new (mat: unknown) => SpriteLike;
	InstancedMesh: new (geo: unknown, mat: unknown, count: number) => InstancedMeshLike;
	Line: new (geo: unknown, mat: unknown) => Object3DLike;
	Points: new (geo: unknown, mat: unknown) => Object3DLike;
	OBJLoader: new () => { parse(text: string): Object3DLike };
	Raycaster: new () => {
		far: number;
		set(origin: Vec3Like, dir: Vec3Like): void;
		intersectObject(obj: Object3DLike, recursive?: boolean): { distance: number; point: Vec3Like }[];
	};
}

export interface RigidBodyLike {
	readonly mesh: MeshLike;
	bodyType: "dynamic" | "kinematic" | "static";
	applyImpulse(impulse: Vec3Like): void;
	getLinearVelocity(target?: Vec3Like): Vec3Like;
	teleport(position: Vec3Like): void;
}

export interface PhysicsWorldLike {
	addBody(
		mesh: MeshLike,
		options?: { bodyType?: "dynamic" | "kinematic" | "static"; density?: number; gravityScale?: number },
	): RigidBodyLike;
	step(dt: number): void;
}

export interface RendererLike {
	shadowMap: { enabled: boolean };
	toneMapping: number;
	toneMappingExposure: number;
	render(scene: SceneLike, camera: CameraLike): void;
	setAnimationLoop(callback: ((timeMs: number) => void) | undefined): void;
}

export interface GameInputAdapter {
	math: {
		abs: (value: number) => number;
		floor: (value: number) => number;
		max: (a: number, b: number) => number;
		min: (a: number, b: number) => number;
		sin: (value: number) => number;
	};
	isKeyDown(key: "LEFT" | "RIGHT" | "UP" | "DOWN" | "SPACE"): boolean;
	onHudUpdate(text: string): void;
	getAspectRatio(): number;
}

export interface GameHandle {
	camera: CameraLike;
	dispose(): void;
}