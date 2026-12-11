import type { NextConfig } from "next";
import deployment from "./data/deployment.json";

const config: NextConfig = {
  output: "export",
  basePath: deployment.basePath,
  trailingSlash: true,
  images: { unoptimized: true },
};
export default config;
