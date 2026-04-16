import { Injectable, Logger } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import { firstValueFrom } from 'rxjs';
import { AxiosError } from 'axios';
import { GithubPort, GithubRepoRaw } from '../../../../application/ports/github.port';
import { ProfileEntity } from '../../../../domain/entities/profile.entity';
import { GithubApiMapper } from './mappers/github-api.mapper';
import { GithubUserNotFoundException } from '../../../../application/exceptions/github-user-not-found.exception';
import { GithubRateLimitException } from '../../../../application/exceptions/github-rate-limit.exception';
import { GithubServiceUnavailableException } from '../../../../application/exceptions/github-service-unavailable.exception';

@Injectable()
export class GithubApiAdapter implements GithubPort {
  private readonly logger = new Logger(GithubApiAdapter.name);
  private readonly baseUrl: string;
  private readonly headers: Record<string, string>;

  constructor(
    private readonly httpService: HttpService,
    private readonly configService: ConfigService,
  ) {
    this.baseUrl = this.configService.get<string>('github.baseUrl', 'https://api.github.com');
    const token = this.configService.get<string>('github.token', '');
    const userAgent = this.configService.get<string>('github.userAgent', 'github-metrics-api');

    this.headers = {
      Accept: 'application/vnd.github.v3+json',
      'User-Agent': userAgent,
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };
  }

  async getProfile(username: string): Promise<ProfileEntity> {
    try {
      const { data } = await firstValueFrom(
        this.httpService.get(`${this.baseUrl}/users/${username}`, {
          headers: this.headers,
        }),
      );
      return GithubApiMapper.toProfile(data);
    } catch (error) {
      this.handleError(error, username);
    }
  }

  async getRepos(username: string): Promise<GithubRepoRaw[]> {
    try {
      const repos: GithubRepoRaw[] = [];
      let page = 1;
      const perPage = 100;

      while (true) {
        const { data } = await firstValueFrom(
          this.httpService.get(`${this.baseUrl}/users/${username}/repos`, {
            headers: this.headers,
            params: { per_page: perPage, page, type: 'owner' },
          }),
        );

        const mapped = GithubApiMapper.toRepos(data);
        repos.push(...mapped);

        if (data.length < perPage) break;
        page++;
      }

      return repos;
    } catch (error) {
      this.handleError(error, username);
    }
  }

  private handleError(error: unknown, username: string): never {
    if (error instanceof AxiosError) {
      const status = error.response?.status;
      this.logger.warn(`GitHub API error: ${status} for user "${username}"`);

      if (status === 404) {
        throw new GithubUserNotFoundException(username);
      }
      if (status === 403 || status === 429) {
        throw new GithubRateLimitException();
      }
    }

    this.logger.error('GitHub API unavailable', error instanceof Error ? error.message : error);
    throw new GithubServiceUnavailableException();
  }
}
