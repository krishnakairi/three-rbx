import { Players, UserInputService, Workspace } from "@rbxts/services";
import * as THREE from "@rbxts/three-rbx";
import { startSpriteRunner2D } from "../shared/games/SpriteRunner2D";
import { startSpaceDefender3D } from "../shared/games/SpaceDefender3D";
import { GameHandle, PhysicsWorldLike, ThreeAPI } from "../shared/games/GameTypes";

const playerGui = Players.LocalPlayer.WaitForChild("PlayerGui") as PlayerGui;
const gui = new Instance("ScreenGui");
gui.Name = "ThreeRbxArcadeHUD";
gui.ResetOnSpawn = false;
gui.Parent = playerGui;

const statusLabel = new Instance("TextLabel");
statusLabel.Size = new UDim2(0, 440, 0, 46);
statusLabel.Position = new UDim2(0.5, -220, 0, 14);
statusLabel.BackgroundColor3 = Color3.fromRGB(15, 23, 42);
statusLabel.TextColor3 = Color3.fromRGB(248, 250, 252);
statusLabel.Font = Enum.Font.GothamBold;
statusLabel.TextSize = 18;
statusLabel.Parent = gui;

const switchBtn = new Instance("TextButton");
switchBtn.Size = new UDim2(0, 180, 0, 36);
switchBtn.Position = new UDim2(0.5, -90, 0, 66);
switchBtn.BackgroundColor3 = Color3.fromRGB(2, 132, 199);
switchBtn.TextColor3 = Color3.fromRGB(255, 255, 255);
switchBtn.Font = Enum.Font.GothamBold;
switchBtn.TextSize = 14;
switchBtn.Text = "Switch to 3D Model";
switchBtn.Parent = gui;

const renderer = new THREE.WebGLRenderer();
let activeMode: "2d" | "3d" = "2d";
let activeGame: GameHandle | undefined;

const inputAdapter = {
	math,
	isKeyDown(key: "LEFT" | "RIGHT" | "UP" | "DOWN" | "SPACE") {
		if (key === "LEFT") return UserInputService.IsKeyDown(Enum.KeyCode.A) || UserInputService.IsKeyDown(Enum.KeyCode.Left);
		if (key === "RIGHT") return UserInputService.IsKeyDown(Enum.KeyCode.D) || UserInputService.IsKeyDown(Enum.KeyCode.Right);
		if (key === "UP") return UserInputService.IsKeyDown(Enum.KeyCode.W) || UserInputService.IsKeyDown(Enum.KeyCode.Up);
		if (key === "DOWN") return UserInputService.IsKeyDown(Enum.KeyCode.S) || UserInputService.IsKeyDown(Enum.KeyCode.Down);
		return UserInputService.IsKeyDown(Enum.KeyCode.Space);
	},
	onHudUpdate(text: string) {
		statusLabel.Text = text;
	},
	getAspectRatio() {
		const cam = Workspace.CurrentCamera;
		return cam ? cam.ViewportSize.X / math.max(cam.ViewportSize.Y, 1) : 16 / 9;
	},
};

function launch2D(): boolean {
	const spritesheet = script.GetAttribute("RunnerSpritesheet");
	if (!typeIs(spritesheet, "string") || !string.match(spritesheet, "^rbxassetid://%d+$")[0]) {
		warn("Set RunnerSpritesheet to a Roblox image asset URI to play Sprite Runner 2D.");
		return false;
	}

	activeGame?.dispose();
	activeMode = "2d";
	switchBtn.Text = "Switch to 3D Model";
	activeGame = startSpriteRunner2D(THREE as unknown as ThreeAPI, renderer, inputAdapter, spritesheet);
	return true;
}

function launch3D(): void {
	activeGame?.dispose();
	activeMode = "3d";
	switchBtn.Text = "Switch to 2D Sprite";
	const physicsWorld = new THREE.PHYSICS.PhysicsWorld(0);
	activeGame = startSpaceDefender3D(
		THREE as unknown as ThreeAPI,
		renderer,
		physicsWorld as unknown as PhysicsWorldLike,
		inputAdapter,
	);
}

switchBtn.MouseButton1Click.Connect(() => {
	if (activeMode === "2d") launch3D();
	else launch2D();
});

if (!launch2D()) launch3D();