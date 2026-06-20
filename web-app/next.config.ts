import type { NextConfig } from "next";

const nextConfig: NextConfig = {
    // 1) Redirect legacy auth route -> /login
    async redirects() {
        return [
            {
                source: "/auth/login",
                destination: "/login",
                permanent: true,
            },
        ];
    },

    // 2) Images
    // - Supabase avatars/storage
    // - (Opcional) añade aquí dominios concretos que uses (ej: images.unsplash.com)
    images: {
        remotePatterns: [
            {
                protocol: "https",
                hostname: "frzccpazdqxkiwzdbsnn.supabase.co",
            },
            {
                protocol: "https",
                hostname: "**.supabase.co",
            },
        ],
    },

    // 3) React / headers
    reactStrictMode: true,
    poweredByHeader: false,
};

export default nextConfig;
