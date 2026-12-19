import { Object3D } from "../core/Object3D";

export class Group extends Object3D {
	public declare instance: Folder;

	constructor(name = "ThreeGroup") {
		super();
		this.name = name;
		const folder = new Instance("Folder");
		folder.Name = name;
		this.instance = folder;
	}
}