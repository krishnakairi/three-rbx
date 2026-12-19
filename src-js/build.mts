import { spawn } from "node:child_process";
import { mkdir } from "node:fs/promises";
import { createRequire } from "node:module";
import { dirname, resolve } from "node:path";
import type { build, InlineConfig } from "vite";

export async function bundleWeb(config: InlineConfig = {}): ReturnType<typeof build> {
	const vite = await import("vite");
	return vite.build(config);
}

export interface RobloxBundleOptions {
	output: string;
	root?: string;
	tsconfig?: string;
	project?: string;
	rojo?: string;
}

export async function bundleRoblox({
	output,
	root = ".",
	tsconfig = "tsconfig.json",
	project = "default.project.json",
	rojo = "rojo",
}: RobloxBundleOptions): Promise<string> {
	const cwd = resolve(root);
	const projectFile = resolve(cwd, project);
	const outputFile = resolve(cwd, output);
	const requireGame = createRequire(resolve(cwd, "package.json"));
	const rbxtsc = requireGame.resolve("roblox-ts/out/CLI/cli.js");

	await run("roblox-ts", process.execPath, [
		rbxtsc, "--type", "game", "--project", resolve(cwd, tsconfig), "--rojo", projectFile,
	], cwd);
	await mkdir(dirname(outputFile), { recursive: true });
	await run("Rojo", rojo, ["build", projectFile, "--output", outputFile], cwd);
	return outputFile;
}

function run(tool: string, command: string, args: string[], cwd: string): Promise<void> {
	return new Promise((resolve, reject) => {
		const child = spawn(command, args, { cwd, stdio: "inherit" });
		child.once("error", (error) => reject(new Error(`Could not start ${tool}: ${error.message}`, { cause: error })));
		child.once("close", (code, signal) => {
			if (code === 0) resolve();
			else reject(new Error(`${tool} failed (${signal ? `signal ${signal}` : `exit code ${code}`})`));
		});
	});
}
