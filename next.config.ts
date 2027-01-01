import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Shapes Hindi text in the share images. It loads its .wasm file from its own folder.
  serverExternalPackages: ["harfbuzzjs"],
  outputFileTracingIncludes: { "/w/**": ["./node_modules/harfbuzzjs/dist/harfbuzz.wasm"] },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
      },
    ],
  },
};

export default nextConfig;
