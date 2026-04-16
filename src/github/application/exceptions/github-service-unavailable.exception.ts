import { ServiceUnavailableException } from '@nestjs/common';
import { ERROR_MESSAGES } from '../../../common/constants/errors.constants';

export class GithubServiceUnavailableException extends ServiceUnavailableException {
  constructor() {
    super(ERROR_MESSAGES.SERVICE_UNAVAILABLE);
  }
}
