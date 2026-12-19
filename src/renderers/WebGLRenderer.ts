import { Lighting, RunService, Workspace } from "@rbxts/services";
import { Scene } from "../objects/Scene";
import { OrthographicCamera, PerspectiveCamera } from "../cameras/Cameras";

export const ACESFilmicToneMapping = 4;

export interface RendererOptions {
	postProcessing?: boolean;
}

export class WebGLRenderer {
	public shadowMap = { enabled: Lighting.GlobalShadows };
	public toneMapping = ACESFilmicToneMapping;
	public toneMappingExposure = 1 + Lighting.ExposureCompensation / 0.8;

	private loopConnection?: RBXScriptConnection;
	private frameTime = 0;
	private bloom?: BloomEffect;
	private colorCorrection?: ColorCorrectionEffect;

	constructor(options: RendererOptions = {}) {
		if (!options.postProcessing) return;

		this.bloom = new Instance("BloomEffect");
		this.bloom.Intensity = 0.6;
		this.bloom.Size = 20;
		this.bloom.Threshold = 1.1;
		this.bloom.Parent = Lighting;

		this.colorCorrection = new Instance("ColorCorrectionEffect");
		this.colorCorrection.Contrast = 0.08;
		this.colorCorrection.Saturation = 0.15;
		this.colorCorrection.Parent = Lighting;
	}

	public setSize(_width: number, _height: number): void {
		// Roblox owns the viewport size and pixel density.
	}

	public setPixelRatio(_ratio: number): void {}

	public render(scene: Scene, camera: PerspectiveCamera | OrthographicCamera): void {
		Lighting.GlobalShadows = this.shadowMap.enabled;
		if (this.colorCorrection) {
			this.colorCorrection.Enabled = this.toneMapping !== 0;
		}
		Lighting.ExposureCompensation = (this.toneMappingExposure - 1) * 0.8;

		scene.syncEnvironment();
		scene.updateMatrixWorld();

		const rbxCam = Workspace.CurrentCamera;
		if (rbxCam) {
			rbxCam.CameraType = Enum.CameraType.Scriptable;
			if (camera instanceof OrthographicCamera) {
				const halfHeight = math.abs(camera.top - camera.bottom) * 0.5;
				const distance = math.max(math.abs(camera.position.z), 1);
				rbxCam.FieldOfView = math.clamp(2 * math.deg(math.atan2(halfHeight, distance)), 1, 120);
			} else {
				rbxCam.FieldOfView = math.clamp(camera.fov, 1, 120);
			}
			rbxCam.CFrame = camera.getLocalCFrame();
		}
	}

	public setAnimationLoop(callback: ((timeMs: number, dt: number) => void) | undefined): void {
		this.loopConnection?.Disconnect();
		this.loopConnection = undefined;

		if (callback) {
			this.loopConnection = RunService.RenderStepped.Connect((dt) => {
				this.frameTime += dt * 1000;
				callback(this.frameTime, dt);
			});
		}
	}

	public dispose(): void {
		this.setAnimationLoop(undefined);
		this.bloom?.Destroy();
		this.colorCorrection?.Destroy();
		this.bloom = undefined;
		this.colorCorrection = undefined;
	}
}

export { WebGLRenderer as RobloxRenderer };