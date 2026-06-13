import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Allow the dev server's internal resources (HMR, React refresh, RSC flight
  // data) to be requested when the app is opened from these LAN origins — e.g.
  // testing on a phone via the machine's IP. Without this, Next 16 blocks them
  // for non-localhost origins and the page loads but never hydrates (links work,
  // buttons don't). Add new IPs here if your network address changes.
  allowedDevOrigins: ['192.168.0.193', '100.118.30.69', '10.5.0.2'],
};

export default nextConfig;
