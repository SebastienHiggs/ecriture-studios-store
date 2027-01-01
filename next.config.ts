import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The ticket PDF reads its fonts from disk, so they must ship with the webhook.
  outputFileTracingIncludes: {
    '/api/webhooks/stripe': ['./assets/fonts/*.ttf'],
  },
  // Keep the background photos for a year. Give a replacement a new file name.
  async headers() {
    return [
      {
        source: '/backgrounds/:file*',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }],
      },
    ]
  },
  // Allow the dev server's internal resources (HMR, React refresh, RSC flight
  // data) to be requested when the app is opened from these LAN origins — e.g.
  // testing on a phone via the machine's IP. Without this, Next 16 blocks them
  // for non-localhost origins and the page loads but never hydrates (links work,
  // buttons don't). Add new IPs here if your network address changes.
  allowedDevOrigins: ['192.168.0.193', '100.118.30.69', '10.5.0.2'],
};

export default nextConfig;
