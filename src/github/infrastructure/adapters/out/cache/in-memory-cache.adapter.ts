import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { CachePort } from '../../../../application/ports/cache.port';

interface CacheEntry<T> {
  value: T;
  expiresAt: number;
}

@Injectable()
export class InMemoryCacheAdapter implements CachePort {
  private readonly logger = new Logger(InMemoryCacheAdapter.name);
  private readonly store = new Map<string, CacheEntry<unknown>>();
  private readonly ttlMs: number;

  constructor(private readonly configService: ConfigService) {
    const ttlSeconds = this.configService.get<number>('cache.ttlSeconds', 300);
    this.ttlMs = ttlSeconds * 1000;
    this.logger.log(`Cache TTL configured: ${ttlSeconds}s`);
  }

  get<T>(key: string): T | null {
    const entry = this.store.get(key) as CacheEntry<T> | undefined;

    if (!entry) return null;

    if (Date.now() > entry.expiresAt) {
      this.store.delete(key);
      this.logger.debug(`Cache expired for key "${key}"`);
      return null;
    }

    this.logger.debug(`Cache hit for key "${key}"`);
    return entry.value;
  }

  set<T>(key: string, value: T): void {
    this.store.set(key, {
      value,
      expiresAt: Date.now() + this.ttlMs,
    });
    this.logger.debug(`Cache set for key "${key}"`);
  }
}
