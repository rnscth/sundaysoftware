import {NextConfig} from 'next';
import createNextIntlPlugin from 'next-intl/plugin';

function normalizeBasePath(value: string | undefined): string {
  const trimmed = (value ?? '').trim();
  if (!trimmed || trimmed === '/') return '';
  const withLeadingSlash = trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
  return withLeadingSlash.replace(/\/+$/, '');
}

// Empty by default so the production Vercel deployment keeps serving from `/`.
// Sunday Lab staging is built/run with NEXT_PUBLIC_BASE_PATH=/web.
const basePath = normalizeBasePath(process.env.NEXT_PUBLIC_BASE_PATH);
const nextConfig: NextConfig = {
  ...(basePath ? {basePath} : {}),
  async redirects() {
    // Next.js does not run the locale middleware for the exact basePath root;
    // send `/web` to the default locale under the same basePath.
    if (!basePath) return [];
    return [{source: '/', destination: '/en', permanent: false}];
  },
};

const withNextIntl = createNextIntlPlugin();
export default withNextIntl(nextConfig);