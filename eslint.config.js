import js from "@eslint/js";
import reactHooks from "eslint-plugin-react-hooks";
import globals from "globals";

export default [
  { ignores: ["**/dist/**"] },
  js.configs.recommended,
  {
    files: ["server/**/*.js", "*.js", "client/vite.config.js"],
    languageOptions: { globals: globals.node },
  },
  {
    files: ["client/src/**/*.{js,jsx}"],
    ...reactHooks.configs.flat.recommended,
    languageOptions: {
      globals: globals.browser,
      parserOptions: { ecmaFeatures: { jsx: true } },
    },
  },
  {
    rules: {
      // Express needs all four arguments in an error handler, even when one is not used.
      "no-unused-vars": ["error", { argsIgnorePattern: "^_" }],
    },
  },
];
