export interface MetricsEntity {
  readonly username: string;
  readonly metrics: {
    readonly totalStars: number;
    readonly followersToReposRatio: number;
    readonly lastPushDaysAgo: number | null;
  };
}
