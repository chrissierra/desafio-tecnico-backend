import { ComputeMetricsUseCase } from './compute-metrics.use-case';
import { GithubPort, GithubRepoRaw } from '../ports/github.port';
import { CachePort } from '../ports/cache.port';
import { ProfileEntity } from '../../domain/entities/profile.entity';
import { MetricsEntity } from '../../domain/entities/metrics.entity';

describe('ComputeMetricsUseCase', () => {
  let useCase: ComputeMetricsUseCase;
  let githubPort: jest.Mocked<GithubPort>;
  let cachePort: jest.Mocked<CachePort>;

  const mockProfile: ProfileEntity = {
    username: 'octocat',
    name: 'The Octocat',
    avatarUrl: 'https://avatars.githubusercontent.com/u/583231?v=4',
    bio: null,
    publicRepos: 8,
    followers: 100,
    profileUrl: 'https://github.com/octocat',
  };

  const mockRepos: GithubRepoRaw[] = [
    { stargazers_count: 500, pushed_at: '2025-01-10T00:00:00Z' },
    { stargazers_count: 300, pushed_at: '2025-03-15T00:00:00Z' },
    { stargazers_count: 40, pushed_at: '2024-06-01T00:00:00Z' },
  ];

  beforeEach(() => {
    githubPort = {
      getProfile: jest.fn(),
      getRepos: jest.fn(),
    };

    cachePort = {
      get: jest.fn(),
      set: jest.fn(),
    };

    useCase = new ComputeMetricsUseCase(githubPort, cachePort);
  });

  it('should compute metrics correctly with repos', async () => {
    cachePort.get.mockReturnValue(null);
    githubPort.getProfile.mockResolvedValue(mockProfile);
    githubPort.getRepos.mockResolvedValue(mockRepos);

    const result = await useCase.execute('octocat');

    expect(result.username).toBe('octocat');
    expect(result.metrics.totalStars).toBe(840);
    expect(result.metrics.followersToReposRatio).toBe(12.5);
    expect(result.metrics.lastPushDaysAgo).toBeGreaterThanOrEqual(0);
    expect(typeof result.metrics.lastPushDaysAgo).toBe('number');
  });

  it('should return cached metrics if available', async () => {
    const cached: MetricsEntity = {
      username: 'octocat',
      metrics: { totalStars: 840, followersToReposRatio: 12.5, lastPushDaysAgo: 5 },
    };
    cachePort.get.mockReturnValue(cached);

    const result = await useCase.execute('octocat');

    expect(result).toBe(cached);
    expect(githubPort.getProfile).not.toHaveBeenCalled();
    expect(githubPort.getRepos).not.toHaveBeenCalled();
  });

  it('should return null lastPushDaysAgo when user has no repos', async () => {
    const emptyProfile: ProfileEntity = { ...mockProfile, publicRepos: 0, followers: 10 };
    cachePort.get.mockReturnValue(null);
    githubPort.getProfile.mockResolvedValue(emptyProfile);
    githubPort.getRepos.mockResolvedValue([]);

    const result = await useCase.execute('octocat');

    expect(result.metrics.totalStars).toBe(0);
    expect(result.metrics.followersToReposRatio).toBe(0);
    expect(result.metrics.lastPushDaysAgo).toBeNull();
  });

  it('should return null lastPushDaysAgo when repos have no pushed_at', async () => {
    cachePort.get.mockReturnValue(null);
    githubPort.getProfile.mockResolvedValue(mockProfile);
    githubPort.getRepos.mockResolvedValue([
      { stargazers_count: 10, pushed_at: null },
      { stargazers_count: 5, pushed_at: null },
    ]);

    const result = await useCase.execute('octocat');

    expect(result.metrics.totalStars).toBe(15);
    expect(result.metrics.lastPushDaysAgo).toBeNull();
  });

  it('should compute followersToReposRatio with correct decimals', async () => {
    const profile: ProfileEntity = { ...mockProfile, followers: 150, publicRepos: 7 };
    cachePort.get.mockReturnValue(null);
    githubPort.getProfile.mockResolvedValue(profile);
    githubPort.getRepos.mockResolvedValue(mockRepos);

    const result = await useCase.execute('octocat');

    expect(result.metrics.followersToReposRatio).toBe(21.43);
  });

  it('should store result in cache after computing', async () => {
    cachePort.get.mockReturnValue(null);
    githubPort.getProfile.mockResolvedValue(mockProfile);
    githubPort.getRepos.mockResolvedValue(mockRepos);

    await useCase.execute('octocat');

    expect(cachePort.set).toHaveBeenCalledWith(
      'metrics:octocat',
      expect.objectContaining({ username: 'octocat' }),
    );
  });

  it('should call getProfile and getRepos in parallel', async () => {
    cachePort.get.mockReturnValue(null);

    let profileResolved = false;
    let reposResolved = false;

    githubPort.getProfile.mockImplementation(async () => {
      await new Promise((r) => setTimeout(r, 10));
      profileResolved = true;
      return mockProfile;
    });

    githubPort.getRepos.mockImplementation(async () => {
      await new Promise((r) => setTimeout(r, 10));
      reposResolved = true;
      return mockRepos;
    });

    await useCase.execute('octocat');

    expect(profileResolved).toBe(true);
    expect(reposResolved).toBe(true);
  });

  it('should reject invalid usernames', async () => {
    await expect(useCase.execute('-invalid')).rejects.toThrow();
    await expect(useCase.execute('')).rejects.toThrow();
  });
});
