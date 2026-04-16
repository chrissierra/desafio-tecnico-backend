import { ApiProperty } from '@nestjs/swagger';

class MetricsDataDto {
  @ApiProperty({ example: 1340 })
  totalStars!: number;

  @ApiProperty({ example: 21.5 })
  followersToReposRatio!: number;

  @ApiProperty({ example: 12, nullable: true })
  lastPushDaysAgo!: number | null;
}

export class MetricsResponseDto {
  @ApiProperty({ example: 'octocat' })
  username!: string;

  @ApiProperty({ type: MetricsDataDto })
  metrics!: MetricsDataDto;
}
