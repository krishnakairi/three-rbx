import { Players } from "@rbxts/services";
import * as THREE from "@rbxts/three-rbx";

const playerGui = Players.LocalPlayer.WaitForChild("PlayerGui") as PlayerGui;
const screenGui = new Instance("ScreenGui");
screenGui.Name = "CelesteClassicGUI";
screenGui.ResetOnSpawn = false;
screenGui.Parent = playerGui;

const scene = new THREE.Scene();
const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 10);
const renderer = new THREE.WebGLRenderer();
renderer.render(scene, camera);
print("Celeste Classic three-rbx client initialized!");
