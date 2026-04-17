export class InvalidUsernameException extends Error {
  constructor(username: string) {
    super(
      `Username "${username}" is invalid. Must contain only alphanumeric characters or hyphens, and cannot begin/end with a hyphen.`,
    );
    this.name = 'InvalidUsernameException';
  }
}