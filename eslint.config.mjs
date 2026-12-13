import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Prototipo de TOTTO vendorizado como referencia: es un bundle generado,
    // no código de la aplicación, y su cabecera dice que no se edita.
    "docs/**",
    "public/microsites/totto-way/**",
    // Motor del recorrido 3D de Beiked: JS plano copiado tal cual del spec de construcción
    // (ver src/app/beiked/_walkthrough/README.md); se regenera desde allí, no se edita a mano.
    "src/app/beiked/_walkthrough/**/*.js",
  ]),
]);

export default eslintConfig;
