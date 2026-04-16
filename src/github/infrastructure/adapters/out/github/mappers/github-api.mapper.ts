import { ProfileEntity } from '../../../../../domain/entities/profile.entity';
import { GithubRepoRaw } from '../../../../../application/ports/github.port';

export class GithubApiMapper {
  static toProfile(data: Record<string, unknown>): ProfileEntity {
    return {
      username: data.login as string,
      name: (data.name as string) ?? null,
      avatarUrl: data.avatar_url as string,
      bio: (data.bio as string) ?? null,
      publicRepos: data.public_repos as number,
      followers: data.followers as number,
      profileUrl: data.html_url as string,
    };
  }

  static toRepos(data: Record<string, unknown>[]): GithubRepoRaw[] {
    return data.map((repo) => ({
      stargazers_count: (repo.stargazers_count as number) ?? 0,
      pushed_at: (repo.pushed_at as string) ?? null,
    }));
  }
}
