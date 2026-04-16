import { Inject, Injectable, Logger } from '@nestjs/common';
import { GITHUB_PORT, CACHE_PORT } from '../../infrastructure/di/tokens';
import { GithubPort } from '../ports/github.port';
import { CachePort } from '../ports/cache.port';
import { ProfileEntity } from '../../domain/entities/profile.entity';
import { Username } from '../../domain/value-objects/username.vo';

@Injectable()
export class GetProfileUseCase {
  private readonly logger = new Logger(GetProfileUseCase.name);

  constructor(
    @Inject(GITHUB_PORT) private readonly githubPort: GithubPort,
    @Inject(CACHE_PORT) private readonly cachePort: CachePort,
  ) {}

  async execute(rawUsername: string): Promise<ProfileEntity> {
    const username = new Username(rawUsername);
    const cacheKey = `profile:${username.value}`;

    this.logger.log(`[START] GetProfile for "${username.value}"`);
    const start = Date.now();

    const cached = this.cachePort.get<ProfileEntity>(cacheKey);
    if (cached) {
      this.logger.log(`[CACHE HIT] GetProfile for "${username.value}" — ${Date.now() - start}ms`);
      return cached;
    }

    const profile = await this.githubPort.getProfile(username.value);
    this.cachePort.set(cacheKey, profile);

    this.logger.log(`[END] GetProfile for "${username.value}" — ${Date.now() - start}ms`);
    return profile;
  }
}
