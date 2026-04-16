export interface ProfileEntity {
  readonly username: string;
  readonly name: string | null;
  readonly avatarUrl: string;
  readonly bio: string | null;
  readonly publicRepos: number;
  readonly followers: number;
  readonly profileUrl: string;
}
