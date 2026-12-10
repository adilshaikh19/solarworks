import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  globalIgnores([".next/**", "drizzle/**", "next-env.d.ts", "node_modules/**"]),
  {
    rules: {
      // Keeps files small and focused (project rule: ~200 lines max).
      "max-lines": ["error", { max: 200, skipBlankLines: true, skipComments: true }],
      "@typescript-eslint/consistent-type-imports": "error",
    },
  },
  // Vendored shadcn/ui primitives follow upstream layout; the size rule does not apply.
  { files: ["src/components/ui/**"], rules: { "max-lines": "off" } },
  // Print pages are fixed-size A4 markup: plain <img> is intended (no responsive optimisation).
  { files: ["src/modules/proposals/print/**", "src/modules/invoices/print/**", "src/modules/purchase-orders/print/**", "src/modules/tenants/components/**"], rules: { "@next/next/no-img-element": "off" } },
]);
