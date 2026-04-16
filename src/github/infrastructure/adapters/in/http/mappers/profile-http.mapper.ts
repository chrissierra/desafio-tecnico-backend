import { ProfileEntity } from '../../../../../domain/entities/profile.entity';
import { ProfileResponseDto } from '../dtos/response/profile-response.dto';

export class ProfileHttpMapper {
  static toResponse(entity: ProfileEntity): ProfileResponseDto {
    const dto = new ProfileResponseDto();
    dto.username = entity.username;
    dto.name = entity.name;
    dto.avatarUrl = entity.avatarUrl;
    dto.bio = entity.bio;
    dto.publicRepos = entity.publicRepos;
    dto.followers = entity.followers;
    dto.profileUrl = entity.profileUrl;
    return dto;
  }
}
