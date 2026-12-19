function signal<T>() {
	const listeners = new Set<(value: T) => void>();
	return {
		Connect(listener: (value: T) => void) {
			listeners.add(listener);
			return { Disconnect: () => listeners.delete(listener) };
		},
		fire(value: T) {
			for (const listener of listeners) listener(value);
		},
	};
}

export const Workspace = {
	Gravity: 50,
	CurrentCamera: {
		CameraType: "Custom",
		FieldOfView: 70,
		CFrame: null as unknown,
		ViewportSize: { X: 1280, Y: 720 },
	},
	Raycast: () => ({
		Instance: lastPartCreated,
		Distance: 1.5,
		Position: { X: 0, Y: 0, Z: 0 },
	}),
	GetPartBoundsInRadius: () => [],
};

export const Lighting = {
	Ambient: null as unknown,
	OutdoorAmbient: null as unknown,
	EnvironmentDiffuseScale: 1,
	GlobalShadows: true,
	Brightness: 1,
	ExposureCompensation: 0,
	ColorShift_Top: null as unknown,
	FogColor: null as unknown,
	FogStart: 0,
	FogEnd: 1000,
};

export const RunService = {
	RenderStepped: signal<number>(),
};

export const UserInputService = {
	InputBegan: signal<{ UserInputType: string }>(),
	InputEnded: signal<{ UserInputType: string }>(),
	InputChanged: signal<{ UserInputType: string; Position: { Z: number } }>(),
};

export const AssetService = {
	CreateEditableImage: (options: { Size: { X: number; Y: number } }) => ({ Size: options.Size }),
};

export const instances: { ClassName: string; Parent: unknown }[] = [];

export let lastPartCreated: unknown = null;
export function setLastPartCreated(part: unknown): void {
	lastPartCreated = part;
}