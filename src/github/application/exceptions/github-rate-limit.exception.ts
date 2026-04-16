import { HttpException, HttpStatus } from '@nestjs/common';
import { ERROR_MESSAGES } from '../../../common/constants/errors.constants';

export class GithubRateLimitException extends HttpException {
  constructor() {
    super(ERROR_MESSAGES.RATE_LIMIT_EXCEEDED, HttpStatus.TOO_MANY_REQUESTS);
  }
}
