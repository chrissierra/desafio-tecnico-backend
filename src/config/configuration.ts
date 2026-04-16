export default () => ({
  port: parseInt(process.env.PORT ?? '3000', 10),
  github: {
    token: process.env.GITHUB_TOKEN || '',
    userAgent: process.env.USER_AGENT || 'github-metrics-api',
    baseUrl: process.env.GITHUB_API_URL || 'https://api.github.com',
  },
  cache: {
    ttlSeconds: parseInt(process.env.CACHE_TTL_SECONDS ?? '300', 10),
  },
});
