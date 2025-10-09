import js from "@eslint/js";
import globals from "globals";
import tseslint from "@typescript-eslint/eslint-plugin";
import tseslintParser from "@typescript-eslint/parser";
import pluginImport from "eslint-plugin-import";
import eslintPluginJest from "eslint-plugin-jest";

export default [
  // TypeScript source files
  {
    files: ["src/**/*.ts"],
    languageOptions: {
      ecmaVersion: "latest",
      sourceType: "module",
      globals: globals.node,
      parser: tseslintParser,
      parserOptions: {
        project: "./tsconfig.json",
      },
    },
    plugins: {
      "@typescript-eslint": tseslint,
      import: pluginImport,
    },
    rules: {
      ...js.configs.recommended.rules,
      ...tseslint.configs.recommended.rules,
      "import/order": ["error", { "newlines-between": "always" }],
      "@typescript-eslint/no-explicit-any": "warn",
      "prefer-const": "warn",
      "@typescript-eslint/explicit-function-return-type": "warn",
      "no-console": ["warn", { allow: ["warn", "error", "info"] }],
      "@typescript-eslint/no-require-imports": "off",
    },
  },
  // JavaScript files (compiled/build)
  {
    files: ["build/**/*.js"],
    languageOptions: {
      ecmaVersion: "latest",
      sourceType: "module",
      globals: globals.node,
    },
    rules: {
      // Disable rules that cause problems with compiled TypeScript code
      "no-unused-vars": "off",
      "require-yield": "off",
    },
  },
  // Other JavaScript files
  {
    files: ["**/*.js", "**/*.mjs"],
    ignores: ["build/**/*.js", "src/**/*.ts"],
    languageOptions: {
      ecmaVersion: "latest",
      sourceType: "module",
      globals: globals.node,
    },
    rules: {
      ...js.configs.recommended.rules,
    },
  },
  // Jest Test files
  {
    files: ['src/tests/**/*.ts', 'src/tests/**/*.js'],
    languageOptions: {
      globals: {
        jest: "readonly",
        describe: "readonly",
        test: "readonly",
        expect: "readonly",
      },
    },
    plugins: {
      "@typescript-eslint": tseslint,
      import: pluginImport,
      jest: eslintPluginJest,
    },
    rules: {
      'jest/no-disabled-tests': 'warn',
      'jest/consistent-test-it': ['error', { fn: 'test' }],
      'jest/prefer-expect-assertions': 'off',
      'jest/valid-expect': 'error',
    },
  },
];
