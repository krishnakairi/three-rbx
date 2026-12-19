# `@rbxts/three-rbx`

One npm package with separate web, Roblox, and build-time entry points.

| Import | Runtime | Exports |
| --- | --- | --- |
| `@rbxts/three-rbx/web` | Browser (ESM) | Actual Three.js named exports and the `THREE` namespace; `PHYSICS` is actual cannon-es. |
| `@rbxts/three-rbx` | Roblox | The roblox-ts API as named exports and `THREE`; `PHYSICS` wraps Roblox physics. |
| `@rbxts/three-rbx/build` | Node.js (ESM) | `bundleWeb()` and `bundleRoblox()`. |

Keep web and build imports out of files compiled by roblox-ts.

## Install

To build a game using the npm package, see [AGENTS.md](AGENTS.md). The guide is
also included in the installed package.

From this directory, run `npm ci` and then `npm pack`. In your game project:

```sh
npm install /path/to/three-rbx/rbxts-three-rbx-0.1.0.tgz
```

## Web

```ts
import { THREE, PHYSICS } from "@rbxts/three-rbx/web";

const scene = new THREE.Scene();
const world = new PHYSICS.World({ gravity: new PHYSICS.Vec3(0, -9.81, 0) });
```

The two physics namespaces are platform-specific, not interchangeable APIs.

## Roblox

Use the standard roblox-ts Rojo mapping for `node_modules/@rbxts` and the
roblox-ts 3.x toolchain. In a client script:

```ts
import * as THREE from "@rbxts/three-rbx";

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(60);
camera.position.set(0, 3, 10);
camera.lookAt(0, 0, 0);

const cube = new THREE.Mesh(
	new THREE.BoxGeometry(2, 2, 2),
	new THREE.MeshStandardMaterial({ color: 0x00ff88 }),
);
scene.add(cube, new THREE.AmbientLight(0xffffff));

const renderer = new THREE.RobloxRenderer();
renderer.setAnimationLoop((_timeMs, deltaSeconds) => {
	cube.rotation.y += deltaSeconds;
	renderer.render(scene, camera);
});

script.Destroying.Connect(() => {
	renderer.dispose();
	scene.dispose();
});
```

## Build a game

In a Node.js ESM build script:

```js
import { bundleRoblox, bundleWeb } from "@rbxts/three-rbx/build";

await bundleWeb({ root: "./web-game" });

const placeFile = await bundleRoblox({
	root: "./roblox-game",
	output: "dist/game.rbxlx",
});
console.log(placeFile);
```

- `bundleWeb()` accepts a Vite inline config and runs a Vite production build.
  By default Vite starts at `index.html` and writes `dist/` under the game root.
- `bundleRoblox()` runs the game's installed `roblox-ts` compiler, then runs
  Rojo and returns the absolute path to the place file. It uses `tsconfig.json`
  and `default.project.json` in the game root unless you supply `tsconfig` or
  `project`. Install Rojo on `PATH` or pass its executable path as `rojo`.
  Choose a `.rbxl` or `.rbxlx` output path.

## What was merged

| Source | Library features |
| --- | --- |
| [Standalone](./src) and [Ping Pong](./examples/ping-pong) | Scene graph, perspective camera, primitive meshes, material and light basics, and the original renderer API. `WebGLRenderer` and `RobloxRenderer` are aliases; `updateWorldTransform()` and `updateMatrixWorld()` both work. |
| [Arcade](./examples/arcade) | Orthographic camera approximation, sprites and spritesheet UVs, `Box3`, OBJ proxy loader, lines, points, instanced parts, raycasting and keyframe animation. |
| [Neon Gauntlet](../neon-gauntlet-three-rbx) | Orbit controls, torus and cone proxies, mesh texture maps, additional lights and materials, linear and exponential fog, optional post-processing, and `PHYSICS` (rigid bodies, impulses, collision callbacks, hinge and spring joints, radius queries). |
| [Celeste](../three-rbx-celeste), [v3](../three-rbx-celeste-v3) and [v4](./examples/celeste-v4) | Plane geometry and orthographic camera compatibility. `CanvasTexture` uses a Roblox `EditableImage` rather than an HTML canvas. |

## Run the examples

[Ping Pong](./examples/ping-pong), [Arcade](./examples/arcade), and
[Celeste v4](./examples/celeste-v4) install this local package rather than including
their own engine copies. Build the package first, then install and run an example:

```sh
npm ci
npm run build
npm --prefix examples/ping-pong ci
npm --prefix examples/ping-pong run test:web
```

Replace `ping-pong` with `arcade` or `celeste-v4`. Run `build:web` for a production
web bundle or `build:rbx` to compile the Roblox project, then use Rojo with that
example's `default.project.json`. After rebuilding the library, reinstall the
example's dependencies to refresh its local copy.

Arcade starts in 3D on Roblox unless the client script has a string attribute
named `RunnerSpritesheet` set to an `rbxassetid://` URI for a 4-column, 2-row atlas.
The browser version generates its own atlas. Celeste v4 gameplay runs in the
browser; its Roblox project initializes only the scene and camera.

## Roblox behavior and limits

- `new WebGLRenderer({ postProcessing: true })` enables Roblox bloom and color
  correction. Camera, fog, lighting and exposure use Roblox services; there is
  no DOM element, and Roblox controls the viewport size and pixel density.
- Orthographic rendering is a field-of-view approximation, not an actual
  orthographic projection. Cone, torus, OBJ and instanced geometry use Roblox
  parts or proxies rather than Three.js triangle rendering. `OBJLoader.parse()`
  reads positions and positive-index triangle faces from a string; it does not
  load MTL materials. `Raycaster` returns the nearest Roblox hit.
- `TextureLoader` wraps a Roblox content URI. Set `imageWidth` and `imageHeight`
  for sprite atlases. For an `EditableImage` map, `CanvasTexture` reads the
  dimensions from the image, and the caller owns the image's lifetime.
- Meshes are noncolliding by default. `PHYSICS.PhysicsWorld.addBody()` enables
  collisions for the body without changing the material shared by other meshes.
- Dispose the renderer, orbit controls and scene when no longer needed.

## Develop

Use Node.js 24 or newer for the development checks below.

```sh
npm ci
npm run lint
npm test
npm run build
npm pack --dry-run
```

VS Code uses `tsconfig.json` to check the Roblox source. The build and watch
scripts use `roblox-ts.json`, which adds the options required by roblox-ts 3.
