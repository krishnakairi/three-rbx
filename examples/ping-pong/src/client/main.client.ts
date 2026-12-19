import { Players, UserInputService, Workspace } from "@rbxts/services";
import * as THREE from "@rbxts/three-rbx";
import { startPingPongGame, RendererLike, ThreeAPI } from "../shared/game/PingPongGame";

const playerGui = Players.LocalPlayer.WaitForChild("PlayerGui") as PlayerGui;
const screenGui = new Instance("ScreenGui");
screenGui.Name = "PingPongHUD";
screenGui.ResetOnSpawn = false;
screenGui.Parent = playerGui;

const scoreLabel = new Instance("TextLabel");
scoreLabel.Size = new UDim2(0, 340, 0, 52);
scoreLabel.Position = new UDim2(0.5, -170, 0, 18);
scoreLabel.BackgroundColor3 = Color3.fromRGB(15, 23, 42);
scoreLabel.BackgroundTransparency = 0.25;
scoreLabel.TextColor3 = Color3.fromRGB(248, 250, 252);
scoreLabel.Font = Enum.Font.GothamBold;
scoreLabel.TextSize = 24;
scoreLabel.Text = "YOU  0  :  0  AI";
scoreLabel.Parent = screenGui;

const hintLabel = new Instance("TextLabel");
hintLabel.Size = new UDim2(0, 340, 0, 24);
hintLabel.Position = new UDim2(0.5, -170, 0, 74);
hintLabel.BackgroundTransparency = 1;
hintLabel.TextColor3 = Color3.fromRGB(148, 163, 184);
hintLabel.Font = Enum.Font.Gotham;
hintLabel.TextSize = 14;
hintLabel.Text = "W / S or Up / Down to move • R to reset";
hintLabel.Parent = screenGui;

const renderer = new THREE.WebGLRenderer();

const gameRenderer: RendererLike = {
	render(scene, camera) {
		if (!(scene instanceof THREE.Scene) || !(camera instanceof THREE.PerspectiveCamera)) {
			error("Ping Pong requires a Roblox scene and perspective camera");
		}
		renderer.render(scene, camera);
	},
	setAnimationLoop(callback) {
		renderer.setAnimationLoop(callback);
	},
};

startPingPongGame(THREE as unknown as ThreeAPI, gameRenderer, {
	math,
	pi: math.pi,
	isUpPressed() {
		return UserInputService.IsKeyDown(Enum.KeyCode.W) || UserInputService.IsKeyDown(Enum.KeyCode.Up);
	},
	isDownPressed() {
		return UserInputService.IsKeyDown(Enum.KeyCode.S) || UserInputService.IsKeyDown(Enum.KeyCode.Down);
	},
	onResetPressed(cb) {
		UserInputService.InputBegan.Connect((input, processed) => {
			if (!processed && input.KeyCode === Enum.KeyCode.R) {
				cb();
			}
		});
	},
	onScoreChange(playerScore, aiScore) {
		scoreLabel.Text = `YOU  ${playerScore}  :  ${aiScore}  AI`;
	},
	getAspectRatio() {
		const cam = Workspace.CurrentCamera;
		return cam ? cam.ViewportSize.X / math.max(cam.ViewportSize.Y, 1) : 16 / 9;
	},
});