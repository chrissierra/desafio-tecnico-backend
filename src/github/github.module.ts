import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { githubProviders } from './infrastructure/di/providers';
import { GetProfileUseCase } from './application/use-cases/get-profile.use-case';
import { ComputeMetricsUseCase } from './application/use-cases/compute-metrics.use-case';
import { ProfilesController } from './infrastructure/adapters/in/http/controllers/profiles.controller';
import { MetricsController } from './infrastructure/adapters/in/http/controllers/metrics.controller';

@Module({
  imports: [
    HttpModule.register({
      timeout: 10000,
      maxRedirects: 3,
    }),
  ],
  controllers: [ProfilesController, MetricsController],
  providers: [...githubProviders, GetProfileUseCase, ComputeMetricsUseCase],
})
export class GithubModule {}
