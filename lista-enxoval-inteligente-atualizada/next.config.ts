import type { NextConfig } from "next";

function supabaseImagePattern() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!url) return [];

  try {
    const { hostname } = new URL(url);
    return [
      {
        protocol: "https" as const,
        hostname,
        pathname: "/storage/v1/object/public/**",
      },
    ];
  } catch {
    // NEXT_PUBLIC_SUPABASE_URL malformada — não derruba o build por causa
    // disso, só significa que next/image não vai conseguir otimizar fotos
    // de produto até a variável ser corrigida.
    return [];
  }
}

const nextConfig: NextConfig = {
  reactStrictMode: true,
  images: {
    remotePatterns: supabaseImagePattern(),
  },
};

export default nextConfig;
