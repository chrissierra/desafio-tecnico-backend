import { IsNotEmpty, IsString, Matches, MaxLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class UsernameParamDto {
  @ApiProperty({
    description: 'GitHub username',
    example: 'octocat',
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(39)
  @Matches(/^[a-zA-Z0-9](?:[a-zA-Z0-9-]*[a-zA-Z0-9])?$/, {
    message: 'Username must contain only alphanumeric characters or hyphens, and cannot begin/end with a hyphen.',
  })
  username!: string;
}
