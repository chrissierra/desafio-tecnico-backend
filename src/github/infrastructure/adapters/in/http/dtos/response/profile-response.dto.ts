import { ApiProperty } from '@nestjs/swagger';

export class ProfileResponseDto {
  @ApiProperty({ example: 'octocat' })
  username!: string;

  @ApiProperty({ example: 'The Octocat', nullable: true })
  name!: string | null;

  @ApiProperty({ example: 'https://avatars.githubusercontent.com/u/583231?v=4' })
  avatarUrl!: string;

  @ApiProperty({ example: null, nullable: true })
  bio!: string | null;

  @ApiProperty({ example: 8 })
  publicRepos!: number;

  @ApiProperty({ example: 100 })
  followers!: number;

  @ApiProperty({ example: 'https://github.com/octocat' })
  profileUrl!: string;
}
