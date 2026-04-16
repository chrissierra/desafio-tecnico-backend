export const ERROR_MESSAGES = {
  USER_NOT_FOUND: (username: string) => `GitHub user "${username}" not found`,
  RATE_LIMIT_EXCEEDED: 'GitHub API rate limit exceeded. Please try again later.',
  SERVICE_UNAVAILABLE: 'GitHub API is temporarily unavailable. Please try again later.',
  INVALID_USERNAME: 'Username must contain only alphanumeric characters or hyphens, and cannot begin/end with a hyphen.',
} as const;
