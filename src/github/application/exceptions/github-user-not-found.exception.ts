import { NotFoundException } from '@nestjs/common';
import { ERROR_MESSAGES } from '../../../common/constants/errors.constants';

export class GithubUserNotFoundException extends NotFoundException {
  constructor(username: string) {
    super(ERROR_MESSAGES.USER_NOT_FOUND(username));
  }
}
