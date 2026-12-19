import { Object3D } from "../core/Object3D";

export class PerspectiveCamera extends Object3D {
	constructor(
		public fov = 70,
		public aspect = 16 / 9,
		public near = 0.1,
		public far = 1000,
	) {
		super();
	}

	public updateProjectionMatrix(): void {}
}

export class OrthographicCamera extends Object3D {
	constructor(
		public left = -10,
		public right = 10,
		public top = 10,
		public bottom = -10,
		public near = 0.1,
		public far = 1000,
	) {
		super();
	}

	public updateProjectionMatrix(): void {}
}