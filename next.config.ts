import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // 保留旧版 ?type= 查询参数的 301 重定向
  async redirects() {
    return [
      {
        source: '/result',
        has: [{ type: 'query', key: 'type', value: 'WOC!' }],
        destination: '/result/WOC',
        permanent: true,
      },
      {
        source: '/result',
        has: [{ type: 'query', key: 'type', value: '(?<t>.+)' }],
        destination: '/result/:t',
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
