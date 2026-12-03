import type { NextConfig } from "next";
import path from "path";

const nextConfig: NextConfig = {
  turbopack: {
    root: path.join(__dirname),
  },
  // the home page is the hub: a static page in public/hub (made by Bright-Future-Kit/scripts/publish_hub.py)
  async rewrites() {
    return { beforeFiles: [{ source: "/", destination: "/hub/index.html" }], afterFiles: [], fallback: [] };
  },
  images: {
    // allow the hero layers to be served at near-lossless quality
    qualities: [75, 95],
    // allow ?v= cache-busting on local images
    localPatterns: [{ pathname: "/**" }],
  },
};

export default nextConfig;
