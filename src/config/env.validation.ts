export function validateEnv(config: Record<string, unknown>): Record<string, unknown> {
  const port = Number(config.PORT ?? 3000);
  if (isNaN(port) || port < 0 || port > 65535) {
    throw new Error(`Invalid PORT: ${config.PORT}`);
  }

  const ttl = Number(config.CACHE_TTL_SECONDS ?? 300);
  if (isNaN(ttl) || ttl < 0) {
    throw new Error(`Invalid CACHE_TTL_SECONDS: ${config.CACHE_TTL_SECONDS}`);
  }

  return config;
}
