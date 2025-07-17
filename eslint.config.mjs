import { dirname } from "path";
import { fileURLToPath } from "url";
import { FlatCompat } from "@eslint/eslintrc";
import tailwindcss from "eslint-plugin-tailwindcss";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const compat = new FlatCompat({
  baseDirectory: __dirname,
});

const eslintConfig = [
  ...compat.extends("next/core-web-vitals", "next/typescript"),
  // Custom rules to prevent hard-coded pixel font sizes & conflicting Tailwind classes
  {
    plugins: {
      tailwindcss,
    },
    rules: {
      // Disallow arbitrary pixel font sizes like text-[22px]
      "no-restricted-syntax": [
        "error",
        {
          selector: "Literal[value=/text-\\\\[[0-9]+px\\\\]/]",
          message:
            "Avoid hard-coded pixel font-sizes; use rem units or Tailwind scale (e.g. text-xl, text-[1.375rem]).",
        },
      ],
    },
  },
];

export default eslintConfig;
