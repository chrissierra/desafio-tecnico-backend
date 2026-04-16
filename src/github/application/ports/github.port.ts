import { ProfileEntity } from '../../domain/entities/profile.entity';

export interface GithubRepoRaw {
  stargazers_count: number;
  pushed_at: string | null;
}

export interface GithubPort {
  getProfile(username: string): Promise<ProfileEntity>;
  getRepos(username: string): Promise<GithubRepoRaw[]>;
}
