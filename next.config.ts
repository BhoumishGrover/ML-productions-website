import type { NextConfig } from "next";

/*
  PREVIEW_NOINDEX=1 marks a build as a preview (e.g. the temporary link we
  share with Michelle while the site is being built). It adds a header to
  every page that tells search engines not to index it, so the preview
  never shows up on Google. The real launch build leaves it unset.
*/
const isPreview = process.env.PREVIEW_NOINDEX === "1";

const nextConfig: NextConfig = {
  async headers() {
    if (!isPreview) return [];
    return [
      {
        source: "/:path*",
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
    ];
  },
};

export default nextConfig;
