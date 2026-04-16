import { Controller, Get, Param, UseInterceptors } from '@nestjs/common';
import { ApiOperation, ApiParam, ApiResponse, ApiTags } from '@nestjs/swagger';
import { ComputeMetricsUseCase } from '../../../../../application/use-cases/compute-metrics.use-case';
import { UsernameParamDto } from '../dtos/request/username-param.dto';
import { MetricsResponseDto } from '../dtos/response/metrics-response.dto';
import { MetricsHttpMapper } from '../mappers/metrics-http.mapper';
import { LoggingInterceptor } from '../../../../../../common/interceptors/logging.interceptor';

@ApiTags('Metrics')
@Controller('metrics')
@UseInterceptors(LoggingInterceptor)
export class MetricsController {
  constructor(private readonly computeMetricsUseCase: ComputeMetricsUseCase) {}

  @Get(':username')
  @ApiOperation({ summary: 'Compute aggregated GitHub metrics for a user' })
  @ApiParam({ name: 'username', example: 'octocat' })
  @ApiResponse({ status: 200, description: 'Metrics computed', type: MetricsResponseDto })
  @ApiResponse({ status: 400, description: 'Invalid username' })
  @ApiResponse({ status: 404, description: 'User not found' })
  @ApiResponse({ status: 429, description: 'GitHub rate limit exceeded' })
  @ApiResponse({ status: 503, description: 'GitHub API unavailable' })
  async getMetrics(@Param() params: UsernameParamDto): Promise<MetricsResponseDto> {
    const metrics = await this.computeMetricsUseCase.execute(params.username);
    return MetricsHttpMapper.toResponse(metrics);
  }
}
