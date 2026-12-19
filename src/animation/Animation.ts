import { Object3D } from "../core/Object3D";

export class VectorKeyframeTrack {
	public targetName: string;
	public property: string;

	constructor(name: string, public times: number[], public values: number[]) {
		const [tName, prop] = string.match(name, "^([^.]+)%.(.+)$");
		this.targetName = (tName as string) ?? name;
		this.property = (prop as string) ?? "position";
	}
}

export class AnimationClip {
	constructor(public name: string, public duration: number, public tracks: VectorKeyframeTrack[]) {}
}

export class AnimationAction {
	public isRunning = false;
	public time = 0;

	constructor(public clip: AnimationClip) {}

	public play(): this {
		this.isRunning = true;
		return this;
	}
}

export class AnimationMixer {
	private actions: AnimationAction[] = [];

	constructor(private root: Object3D) {}

	public clipAction(clip: AnimationClip): AnimationAction {
		const action = new AnimationAction(clip);
		this.actions.push(action);
		return action;
	}

	public update(dt: number): void {
		for (const action of this.actions) {
			if (!action.isRunning) continue;
			action.time = (action.time + dt) % action.clip.duration;

			for (const track of action.clip.tracks) {
				const target = this.root.getObjectByName(track.targetName);
				if (!target) continue;

				const count = track.times.size();
				if (count < 2) continue;

				let idx = 0;
				for (let i = 0; i < count - 1; i++) {
					if (action.time >= track.times[i] && action.time <= track.times[i + 1]) {
						idx = i;
						break;
					}
				}

				const t0 = track.times[idx];
				const t1 = track.times[idx + 1];
				const alpha = t1 > t0 ? (action.time - t0) / (t1 - t0) : 0;

				const i0 = idx * 3;
				const i1 = (idx + 1) * 3;
				const x = track.values[i0] + (track.values[i1] - track.values[i0]) * alpha;
				const y = track.values[i0 + 1] + (track.values[i1 + 1] - track.values[i0 + 1]) * alpha;
				const z = track.values[i0 + 2] + (track.values[i1 + 2] - track.values[i0 + 2]) * alpha;

				if (track.property === "position") {
					target.position.set(x, y, z);
				} else if (track.property === "scale") {
					target.scale.set(x, y, z);
				} else if (track.property === "rotation") {
					target.rotation.set(x, y, z);
				}
			}
		}
	}
}