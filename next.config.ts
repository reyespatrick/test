import type { NextConfig } from 'next';

const config: NextConfig = {
  // Les photos de chantier proviennent du stockage Supabase, via des URL
  // signées. Le hostname est dérivé de l'URL du projet pour éviter de le
  // dupliquer dans la configuration.
  images: {
    remotePatterns: process.env.NEXT_PUBLIC_SUPABASE_URL
      ? [
          {
            protocol: 'https',
            hostname: new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).hostname,
            pathname: '/storage/v1/object/sign/**',
          },
        ]
      : [],
  },
};

export default config;
