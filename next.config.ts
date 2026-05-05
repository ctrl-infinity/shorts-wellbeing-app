import type { NextConfig } from 'next'

const isDev = process.env.NODE_ENV === 'development'

const nextConfig: NextConfig = {
  async headers() {
    return [{
      source: '/(.*)',
      headers: [{
        key: 'Content-Security-Policy',
        value: [
          "default-src 'self'",
          `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ''} https://www.youtube.com https://s.ytimg.com`,
          "frame-src https://www.youtube.com https://www.youtube-nocookie.com",
          "img-src 'self' data: https://i.ytimg.com https://yt3.ggpht.com",
          "media-src https://*.googlevideo.com",
          "worker-src blob:",
          "connect-src 'self'",
          "style-src 'self' 'unsafe-inline'",
          "font-src 'self'",
          "object-src 'none'",
        ].join('; '),
      }],
    }]
  },
}

export default nextConfig
