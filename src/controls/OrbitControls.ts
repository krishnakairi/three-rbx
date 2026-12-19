import { UserInputService } from "@rbxts/services";
import { PerspectiveCamera } from "../cameras/Cameras";
import { Vector3 } from "../math/Vector3";

export class OrbitControls {
	public target = new Vector3(0, 0, 0);
	public enableDamping = true;
	public dampingFactor = 0.12;
	public minDistance = 8;
	public maxDistance = 65;

	private radius = 24;
	private yaw = 0;
	private pitch = 0.45;
	private targetYaw = 0;
	private targetPitch = 0.45;
	private isDragging = false;
	private connections: RBXScriptConnection[];

	constructor(private camera: PerspectiveCamera) {
		this.connections = [
			UserInputService.InputBegan.Connect((input) => {
				if (input.UserInputType === Enum.UserInputType.MouseButton2) this.isDragging = true;
			}),
			UserInputService.InputEnded.Connect((input) => {
				if (input.UserInputType === Enum.UserInputType.MouseButton2) this.isDragging = false;
			}),
			UserInputService.InputChanged.Connect((input) => {
				if (input.UserInputType === Enum.UserInputType.MouseMovement && this.isDragging) {
					this.targetYaw -= input.Delta.X * 0.008;
					this.targetPitch = math.clamp(this.targetPitch + input.Delta.Y * 0.006, 0.15, 1.35);
				} else if (input.UserInputType === Enum.UserInputType.MouseWheel) {
					this.radius = math.clamp(this.radius - input.Position.Z * 2.5, this.minDistance, this.maxDistance);
				}
			}),
		];
	}

	public dispose(): void {
		for (const connection of this.connections) connection.Disconnect();
		this.connections.clear();
	}

	public setSpherical(radius: number, yaw: number, pitch: number): void {
		this.radius = math.clamp(radius, this.minDistance, this.maxDistance);
		this.yaw = yaw;
		this.targetYaw = yaw;
		this.pitch = pitch;
		this.targetPitch = pitch;
	}

	public update(): void {
		const alpha = this.enableDamping ? this.dampingFactor : 1;
		this.yaw += (this.targetYaw - this.yaw) * alpha;
		this.pitch += (this.targetPitch - this.pitch) * alpha;

		const cosPitch = math.cos(this.pitch);
		const cx = this.target.x + math.sin(this.yaw) * cosPitch * this.radius;
		const cy = this.target.y + math.sin(this.pitch) * this.radius;
		const cz = this.target.z + math.cos(this.yaw) * cosPitch * this.radius;

		this.camera.position.set(cx, cy, cz);
		this.camera.lookAt(this.target);
	}
}