import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // self-contained server bundle for the container image
  output: "standalone",

  // node-routeros is a plain Node library (optional require of
  // source-map-support trips the bundler) — load it at runtime instead
  serverExternalPackages: ["node-routeros"],

  // rosPatch reaches into node-routeros/dist/Channel at runtime to fix the
  // RouterOS v7 `!empty` crash; make sure the whole package ships with the
  // standalone build instead of relying on the tracer to follow that path
  outputFileTracingIncludes: {
    "/api/**/*": ["./node_modules/node-routeros/**/*"],
  },
};

export default nextConfig;
