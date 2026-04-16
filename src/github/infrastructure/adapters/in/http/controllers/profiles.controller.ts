import { Controller, Get, Param, UseInterceptors } from '@nestjs/common';
import { ApiOperation, ApiParam, ApiResponse, ApiTags } from '@nestjs/swagger';
import { GetProfileUseCase } from '../../../../../application/use-cases/get-profile.use-case';
import { UsernameParamDto } from '../dtos/request/username-param.dto';
import { ProfileResponseDto } from '../dtos/response/profile-response.dto';
import { ProfileHttpMapper } from '../mappers/profile-http.mapper';
import { LoggingInterceptor } from '../../../../../../common/interceptors/logging.interceptor';

@ApiTags('Profiles')
@Controller('profiles')
@UseInterceptors(LoggingInterceptor)
export class ProfilesController {
  constructor(private readonly getProfileUseCase: GetProfileUseCase) {}

  @Get(':username')
  @ApiOperation({ summary: 'Get GitHub user profile summary' })
  @ApiParam({ name: 'username', example: 'octocat' })
  @ApiResponse({ status: 200, description: 'Profile found', type: ProfileResponseDto })
  @ApiResponse({ status: 400, description: 'Invalid username' })
  @ApiResponse({ status: 404, description: 'User not found' })
  @ApiResponse({ status: 429, description: 'GitHub rate limit exceeded' })
  @ApiResponse({ status: 503, description: 'GitHub API unavailable' })
  async getProfile(@Param() params: UsernameParamDto): Promise<ProfileResponseDto> {
    const profile = await this.getProfileUseCase.execute(params.username);
    return ProfileHttpMapper.toResponse(profile);
  }
}
