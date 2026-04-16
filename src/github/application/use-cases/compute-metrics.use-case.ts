import { Inject, Injectable, Logger } from '@nestjs/common';
import { GITHUB_PORT, CACHE_PORT } from '../../infrastructure/di/tokens';
import { GithubPort } from '../ports/github.port';
import { CachePort } from '../ports/cache.port';
import { MetricsEntity } from '../../domain/entities/metrics.entity';
import { Username } from '../../domain/value-objects/username.vo';
import { MetricsCalculatorService } from '../services/metrics-calculator.service';

@Injectable()
export class ComputeMetricsUseCase {
  private readonly logger = new Logger(ComputeMetricsUseCase.name);

  constructor(
    @Inject(GITHUB_PORT) private readonly githubPort: GithubPort,
    @Inject(CACHE_PORT) private readonly cachePort: CachePort,
  ) {}

  async execute(rawUsername: string): Promise<MetricsEntity> {
    const username = new Username(rawUsername);
    const cacheKey = `metrics:${username.value}`;

    this.logger.log(`[START] ComputeMetrics for "${username.value}"`);
    const start = Date.now();

    const cached = this.cachePort.get<MetricsEntity>(cacheKey);
    if (cached) {
      this.logger.log(`[CACHE HIT] ComputeMetrics for "${username.value}" — ${Date.now() - start}ms`);
      return cached;
    }

    const [profile, repos] = await Promise.all([
      this.githubPort.getProfile(username.value),
      this.githubPort.getRepos(username.value),
    ]);

    const computed = MetricsCalculatorService.compute(
      repos,
      profile.followers,
      profile.publicRepos,
    );

    const result: MetricsEntity = {
      username: username.value,
      metrics: computed,
    };

    this.cachePort.set(cacheKey, result);

    this.logger.log(`[END] ComputeMetrics for "${username.value}" — ${Date.now() - start}ms`);
    return result;
  }
}
