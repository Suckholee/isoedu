/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  experimental: {
    serverComponentsExternalPackages: ['@h1r-ai/croche'],
    outputFileTracingIncludes: {'/api/main-mentor': ['./node_modules/@h1r-ai/croche/dist/**/*']},
    outputFileTracingExcludes: {'*': [
      './.croche/**/*', './.env*',
      './data/client-drive/**/*', './data/business-plan-corpus/**/*',
      './data/government-programs/evidence/**/*',
      './data/drive-import-20261112/**/*', './data/business-plan-form-audit-20261112/**/*',
      './참고자료/**/*', './참고자료/**/*', '**/사업계획서_작성사례/**/*',
    ]},
  },
  // Keep development assets isolated from production builds.
  distDir: process.env.NODE_ENV === 'development' ? '.next-dev' : '.next',
};

export default nextConfig;
