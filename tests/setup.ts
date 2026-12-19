import { instances, setLastPartCreated } from "./rbx-mock";

Object.defineProperties(Array.prototype, {
	size: { value(this: unknown[]) { return this.length; } },
	clear: { value(this: unknown[]) { this.length = 0; } },
});

class MockVector3 {
	constructor(public X = 0, public Y = 0, public Z = 0) {}
	add(v: MockVector3) {
		return new MockVector3(this.X + v.X, this.Y + v.Y, this.Z + v.Z);
	}
	sub(v: MockVector3) {
		return new MockVector3(this.X - v.X, this.Y - v.Y, this.Z - v.Z);
	}
	mul(s: number) {
		return new MockVector3(this.X * s, this.Y * s, this.Z * s);
	}
	get Magnitude() {
		return Math.sqrt(this.X * this.X + this.Y * this.Y + this.Z * this.Z);
	}
}

class MockVector2 {
	constructor(public X = 0, public Y = 0) {}
}

class MockCFrame {
	public Position: MockVector3;
	public LookVector = new MockVector3(0, 0, -1);

	constructor(x: number | MockVector3 = 0, y = 0, z = 0) {
		if (x instanceof MockVector3) {
			this.Position = new MockVector3(x.X, x.Y, x.Z);
		} else {
			this.Position = new MockVector3(x, y, z);
		}
	}
	mul(other: MockCFrame) {
		return new MockCFrame(this.Position.add(other.Position));
	}
	PointToWorldSpace(v: MockVector3) {
		return this.Position.add(v);
	}
	VectorToWorldSpace(v: MockVector3) {
		return v;
	}
	ToEulerAnglesXYZ(): [number, number, number] {
		return [0, 0, 0];
	}
	ToAxisAngle(): [MockVector3, number] {
		return [new MockVector3(0, 1, 0), 0];
	}
	static Angles(rx = 0, ry = 0, rz = 0) {
		return new MockCFrame(rx * 0, ry * 0, rz * 0);
	}
	static lookAt(pos: MockVector3, _target: MockVector3) {
		return new MockCFrame(pos);
	}
}

class MockColor3 {
	constructor(public R = 1, public G = 1, public B = 1) {}
	Lerp(other: MockColor3, t: number) {
		return new MockColor3(
			this.R + (other.R - this.R) * t,
			this.G + (other.G - this.G) * t,
			this.B + (other.B - this.B) * t,
		);
	}
}

class MockUDim2 {
	constructor(public XScale = 0, public XOffset = 0, public YScale = 0, public YOffset = 0) {}
}

class MockInstance {
	public Name = "";
	public Parent: unknown = undefined;
	public Size = new MockVector3(1, 1, 1);
	public CFrame = new MockCFrame();
	public AssemblyLinearVelocity = new MockVector3();
	public AssemblyAngularVelocity = new MockVector3();
	public AssemblyMass = 10;
	public Anchored = true;
	public CanCollide = true;
	public Transparency = 0;
	public ImageRectSize = new MockVector2();
	public ImageRectOffset = new MockVector2();
	public Touched = { Connect: () => ({ Disconnect: () => {} }) };

	constructor(public ClassName: string) {
		instances.push(this);
		if (ClassName === "Part" || ClassName === "WedgePart") {
			setLastPartCreated(this);
		}
	}
	get Position() {
		return this.CFrame.Position;
	}
	set Position(position: MockVector3) {
		this.CFrame = new MockCFrame(position);
	}
	FindFirstChildOfClass(name: string) {
		return instances.find((instance) => instance.Parent === this && instance.ClassName === name);
	}
	IsA(name: string) {
		if (name === "BasePart") return this.ClassName === "Part" || this.ClassName === "WedgePart";
		return this.ClassName === name;
	}
	ApplyImpulse(v: MockVector3) {
		this.AssemblyLinearVelocity = this.AssemblyLinearVelocity.add(v.mul(1 / this.AssemblyMass));
	}
	Destroy() {
		this.Parent = undefined;
	}
}

const g = globalThis as Record<string, unknown>;
g.Vector3 = MockVector3;
g.Vector2 = MockVector2;
g.CFrame = MockCFrame;
g.Color3 = MockColor3;
g.UDim2 = MockUDim2;
g.Instance = MockInstance;
g.Content = {
	none: { kind: "none" },
	fromUri: (value: string) => ({ kind: "uri", value }),
	fromObject: (value: object) => ({ kind: "object", value }),
};
g.PhysicalProperties = class {
	constructor(public density: number, public friction: number, public elasticity: number) {}
};
g.Enum = {
	PartType: { Block: "Block", Ball: "Ball", Cylinder: "Cylinder" },
	SurfaceType: { Smooth: "Smooth" },
	Material: { SmoothPlastic: "SmoothPlastic", Neon: "Neon", Metal: "Metal", Plastic: "Plastic", Concrete: "Concrete" },
	NormalId: { Top: "Top", Bottom: "Bottom", Front: "Front", Back: "Back", Left: "Left", Right: "Right" },
	UserInputType: { MouseButton2: "MouseButton2", MouseMovement: "MouseMovement", MouseWheel: "MouseWheel" },
	CameraType: { Scriptable: "Scriptable" },
	RaycastFilterType: { Include: "Include" },
	ActuatorRelativeTo: { World: "World" },
	ActuatorType: { Motor: "Motor" },
	ScaleType: { Stretch: "Stretch" },
};
g.RaycastParams = class {
	FilterType = "Include";
	FilterDescendantsInstances: unknown[] = [];
};
g.os = { clock: () => Date.now() / 1000 };
g.tonumber = (v: string) => Number(v);
g.typeIs = (v: unknown, t: string) => {
	if (t === "number") return typeof v === "number";
	if (t === "Color3") return v instanceof MockColor3;
	return typeof v === t;
};
g.math = {
	pi: Math.PI,
	huge: Infinity,
	abs: Math.abs,
	min: Math.min,
	max: Math.max,
	floor: Math.floor,
	ceil: Math.ceil,
	round: Math.round,
	sqrt: Math.sqrt,
	sin: Math.sin,
	cos: Math.cos,
	atan2: Math.atan2,
	deg: (r: number) => (r * 180) / Math.PI,
	rad: (d: number) => (d * Math.PI) / 180,
	clamp: (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v)),
	random: (lo?: number, hi?: number) =>
		lo !== undefined && hi !== undefined ? Math.floor(Math.random() * (hi - lo + 1)) + lo : Math.random(),
};
g.string = {
	match: (str: string, pattern: string) => {
		if (pattern === "^([^.]+)%.(.+)$") {
			const idx = str.indexOf(".");
			return idx >= 0 ? [str.slice(0, idx), str.slice(idx + 1)] : [];
		}
		if (pattern.startsWith("^v%s+")) {
			const m = str.match(/^v\s+([-\d.eE]+)\s+([-\d.eE]+)\s+([-\d.eE]+)/);
			return m ? m.slice(1) : [];
		}
		if (pattern.startsWith("^f%s+")) {
			const m = str.match(/^f\s+(\d+)\S*\s+(\d+)\S*\s+(\d+)/);
			return m ? m.slice(1) : [];
		}
		return [];
	},
	gmatch: (str: string, _pattern: string) => str.split(/\r?\n/).map((line) => [line]),
};