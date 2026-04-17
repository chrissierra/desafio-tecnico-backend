import { InvalidUsernameException } from '../exceptions/invalid-username.exception';

export class Username {
  private static readonly VALID_PATTERN = /^[a-zA-Z0-9](?:[a-zA-Z0-9-]*[a-zA-Z0-9])?$/;

  readonly value: string;

  constructor(raw: string) {
    const trimmed = raw.trim().toLowerCase();

    if (!trimmed || trimmed.length > 39 || !Username.VALID_PATTERN.test(trimmed)) {
      throw new InvalidUsernameException(raw);
    }

    this.value = trimmed;
  }
}
