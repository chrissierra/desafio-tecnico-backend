import { MetricsEntity } from '../../../../../domain/entities/metrics.entity';
import { MetricsResponseDto } from '../dtos/response/metrics-response.dto';

export class MetricsHttpMapper {
  static toResponse(entity: MetricsEntity): MetricsResponseDto {
    const dto = new MetricsResponseDto();
    dto.username = entity.username;
    dto.metrics = {
      totalStars: entity.metrics.totalStars,
      followersToReposRatio: entity.metrics.followersToReposRatio,
      lastPushDaysAgo: entity.metrics.lastPushDaysAgo,
    };
    return dto;
  }
}
