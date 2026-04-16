import { GithubRepoRaw } from '../ports/github.port';

export interface ComputedMetrics {
  totalStars: number;
  followersToReposRatio: number;
  lastPushDaysAgo: number | null;
}

export class MetricsCalculatorService {
  static compute(
    repos: GithubRepoRaw[],
    followers: number,
    publicRepos: number,
  ): ComputedMetrics {
    const totalStars = repos.reduce(
      (sum, repo) => sum + (repo.stargazers_count ?? 0),
      0,
    );

    const followersToReposRatio =
      publicRepos > 0
        ? Math.round((followers / publicRepos) * 100) / 100
        : 0;

    const lastPushDaysAgo = MetricsCalculatorService.computeLastPushDaysAgo(repos);

    return { totalStars, followersToReposRatio, lastPushDaysAgo };
  }

  private static computeLastPushDaysAgo(repos: GithubRepoRaw[]): number | null {
    const pushDates = repos
      .map((r) => r.pushed_at)
      .filter((d): d is string => d !== null)
      .map((d) => new Date(d).getTime());

    if (pushDates.length === 0) return null;

    const mostRecent = Math.max(...pushDates);
    const diffMs = Date.now() - mostRecent;
    return Math.floor(diffMs / (1000 * 60 * 60 * 24));
  }
}
