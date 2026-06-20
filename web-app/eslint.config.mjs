import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    files: ["src/**/*.{ts,tsx}"],
    rules: {
      "@typescript-eslint/no-explicit-any": "warn",
      "prefer-const": "warn",
      "react-hooks/immutability": "warn",
      "@typescript-eslint/no-require-imports": "warn",
      "react/no-unescaped-entities": "warn",
      "react/jsx-no-comment-textnodes": "warn",
      "react-hooks/set-state-in-effect": "warn",
      "react-hooks/preserve-manual-memoization": "warn",
    },
  },
  {
    files: ["src/**/*.js"],
    rules: {
      "@typescript-eslint/no-require-imports": "warn",
    },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    "backups_migration/**",
    "scratch/**",
    "tmp/**",
      "src/src/**",
      "src/app/REvisar/**",
      "src/app/(dashboard)/prueba/**",
      "src/app/(dashboard)/reporting/**",
      "src/app/(dashboard)/settings/**",
      "src/app/(dashboard)/treasury/**",
      "src/app/api/**/*.js",
      "src/scripts/**",
      "src/lib/brain/__tests__/**",
      "src/lib/treasury/preview-mock-data.ts",
      "src/lib/treasury/preview-treasury-data.ts",
      "playwright-report/**",
      "test-results/**",
  ]),
]);

export default eslintConfig;
