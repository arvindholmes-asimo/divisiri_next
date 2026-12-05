import nextVitals from "eslint-config-next/core-web-vitals";
import nextTypescript from "eslint-config-next/typescript";

const config = [
  { ignores: [".next/**", "node_modules/**", "src/generated/**", "next-env.d.ts", "backend/**", ".claude/**"] },
  ...nextVitals,
  ...nextTypescript,
];

export default config;
