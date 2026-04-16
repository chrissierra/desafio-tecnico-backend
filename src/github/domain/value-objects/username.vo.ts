import { BadRequestException } from '@nestjs/common';
import { ERROR_MESSAGES } from '../../../common/constants/errors.constants';

export class Username {
  private static readonly VALID_PATTERN = /^[a-zA-Z0-9](?:[a-zA-Z0-9-]*[a-zA-Z0-9])?$/;

  readonly value: string;

  constructor(raw: string) {
    const trimmed = raw.trim().toLowerCase();

    if (!trimmed || trimmed.length > 39 || !Username.VALID_PATTERN.test(trimmed)) {
      throw new BadRequestException(ERROR_MESSAGES.INVALID_USERNAME);
    }

    this.value = trimmed;
  }
}
