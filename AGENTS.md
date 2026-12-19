# Build your own game with `@rbxts/three-rbx`

These instructions are for game projects that consume the published npm package.
Create the game in the user's own repository, or work in their existing game
project. Do not clone or modify the three-rbx repository to build a game.

## Start a game project

Choose the requested target: web, Roblox, or both. Preserve the user's existing
tooling and file layout when adding to an existing project. From the game project
root, install the package from npm:

```sh
npm install @rbxts/three-rbx
```

- **Web:** For a new game, use a Vite TypeScript project. In a separate parent
  directory, run:
```sh
npm create vite@latest my-game -- --template vanilla-ts
cd my-game
npm install
npm install @rbxts/three-rbx
npm run dev
```
- **Roblox:** Start with a [roblox-ts 3.x game project](https://roblox-ts.com/docs/quick-start/),
  with roblox-ts installed locally and a Rojo project file. Keep the standard
  Rojo mapping for `node_modules/@rbxts`, including the `@rbxts` scope under
  `rbxts_include.node_modules`. Add gameplay to a client script and put
  server-authoritative game state in server scripts where needed.

The installed npm package already includes Luau, JavaScript, and TypeScript
declarations. The game builds its own source, not the package.

## Use the right entry point

| Target | Import | Notes |
| --- | --- | --- |
| Roblox | `import { THREE, PHYSICS } from "@rbxts/three-rbx"` | `THREE.RobloxRenderer` renders Roblox instances; `PHYSICS.PhysicsWorld` uses native Roblox physics. |
| Web | `import { THREE, PHYSICS } from "@rbxts/three-rbx/web"` | `THREE` is actual Three.js; `PHYSICS.World` is cannon-es. |
| Build scripts | `import { bundleWeb, bundleRoblox } from "@rbxts/three-rbx/build"` | Node.js ESM only. Do not import this from a game runtime. |

- Keep DOM, `window`, and browser-only assets out of files compiled by roblox-ts.
  Keep Roblox services and Luau globals out of browser code.
- Set up the scene, camera, renderer, and input for the selected target. Build
  the requested gameplay loop, not just a rendering demo. On the web, attach
  the renderer's canvas to the page and update viewport dimensions on resize.
- For shared gameplay, pass controls, timing, math, and physics through small
  adapters. The physics namespaces have different APIs; do not assume one can
  stand in for the other. The Roblox render loop receives elapsed milliseconds
  and delta seconds; the browser callback receives the frame timestamp in
  milliseconds.
- Use a Roblox asset URI (`rbxassetid://<id>`) or `CanvasTexture` backed by an
  `EditableImage` on Roblox. A browser file path is not a Roblox asset ID.
  Roblox orthographic cameras and some geometries are approximations; see the
  [README](README.md#roblox-behavior-and-limits).
- On restart, scene switch, or shutdown, stop the animation loop and dispose
  the old scene, controls, and owned resources.

## Build and verify

- **Web:** Run the game's production build (for a Vite scaffold, `npm run build`).
  Verify the game loads, its controls work, and no browser runtime errors occur.
- **Roblox:** Compile with the game's build script or `npx rbxtsc --type game`.
  Serve or build the place with Rojo. Verify gameplay in Roblox Studio when
  available; a successful Luau compile is not a Studio playtest.

For an automated web build, run a Node.js ESM script from the game's root:

```js
import { bundleWeb } from "@rbxts/three-rbx/build";

await bundleWeb();
```

For an automated Roblox build, run a Node.js ESM script from the Roblox game's
root:

```js
import { bundleRoblox } from "@rbxts/three-rbx/build";

await bundleRoblox({ output: "dist/my-game.rbxlx" });
```

By default the Roblox helper uses the game's `tsconfig.json` and
`default.project.json`. If the game uses different filenames, pass `tsconfig`
or `project`. It needs Rojo on `PATH` or an explicit `rojo` executable path.
