import js from "@eslint/js";
import tseslint from "typescript-eslint";

export default [
	{ ignores: ["examples/", "include/", "out/", "out-js/"] },
	js.configs.recommended,
	...tseslint.configs.recommended,
	{
		files: ["**/*.{ts,mts}"],
		rules: {
			"@typescript-eslint/no-unused-vars": ["error", { argsIgnorePattern: "^_" }],
		},
	},
];
