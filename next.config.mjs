/** @type {import('next').NextConfig} */
export default {
  // `npm run build` writes the whole site to out/, which any web host can serve
  output: 'export',
  eslint: { ignoreDuringBuilds: true },
};
