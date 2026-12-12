/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    // Product images come from the store API, so any HTTPS host is allowed.
    remotePatterns: [{ protocol: "https", hostname: "**" }],
  },
  async redirects() {
    return [
      // /shop used to be the sign-up form; the store lives at /store.
      { source: "/shop", destination: "/store", permanent: true },
    ];
  },
};

export default nextConfig;
