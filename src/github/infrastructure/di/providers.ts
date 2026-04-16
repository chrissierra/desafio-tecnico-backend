import { Provider } from '@nestjs/common';
import { GITHUB_PORT, CACHE_PORT } from './tokens';
import { GithubApiAdapter } from '../adapters/out/github/github-api.adapter';
import { InMemoryCacheAdapter } from '../adapters/out/cache/in-memory-cache.adapter';

export const githubProviders: Provider[] = [
  {
    provide: GITHUB_PORT,
    useClass: GithubApiAdapter,
  },
  {
    provide: CACHE_PORT,
    useClass: InMemoryCacheAdapter,
  },
];
