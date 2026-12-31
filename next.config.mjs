const nextConfig = {
  async rewrites() {
    return {
      beforeFiles: [{ source: "/", destination: "/tracker.html" }],
    };
  },
};

export default nextConfig;
