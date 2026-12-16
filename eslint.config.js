import tseslint from "typescript-eslint";
import noComments from "./eslint-rules/no-comments.js";

export default [
  { ignores: ["dist/", "out/", "release/"] },
  {
    files: ["**/*.{js,jsx,ts,tsx}"],
    languageOptions: {
      parser: tseslint.parser,
      parserOptions: { ecmaFeatures: { jsx: true } },
    },
    linterOptions: { noInlineConfig: true },
    plugins: { local: { rules: { "no-comments": noComments } } },
    rules: {
      "local/no-comments": "error",
      "max-lines": ["error", { max: 400 }],
    },
  },
];
