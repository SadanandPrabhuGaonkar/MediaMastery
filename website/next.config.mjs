export default {
  devIndicators: false,
  // Strapi's uploads are served from the site's own address, so pictures are resized like local ones
  rewrites: async () => (process.env.STRAPI_URL ? [{ source: "/uploads/:path*", destination: `${process.env.STRAPI_URL}/uploads/:path*` }] : []),
  images: { qualities: [90], remotePatterns: [{ protocol: "https", hostname: "res.cloudinary.com" }], unoptimized: process.env.RAW_IMAGES === "1" },
};
