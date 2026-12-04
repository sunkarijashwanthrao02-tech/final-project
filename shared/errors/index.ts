export const ERROR_CODES = {
  VALIDATION: 'VALIDATION_ERROR',
  AI_UNAVAILABLE: 'AI_UNAVAILABLE',
  AI_INVALID_RESPONSE: 'AI_INVALID_RESPONSE',
  RATE_LIMITED: 'RATE_LIMITED',
  UNAUTHORIZED: 'UNAUTHORIZED',
  NOT_FOUND: 'NOT_FOUND',
  PAYLOAD_TOO_LARGE: 'PAYLOAD_TOO_LARGE',
  INTERNAL: 'INTERNAL_ERROR',
} as const;

export type ErrorCode = (typeof ERROR_CODES)[keyof typeof ERROR_CODES];

/** Codes the browser client can surface (server codes plus transport failures). */
export type ClientErrorCode = ErrorCode | 'HTTP_ERROR';

/** Typed error carrying an HTTP status and a client-safe message. */
export class AppError<C extends string = ErrorCode> extends Error {
  readonly code: C;
  readonly status: number;
  readonly details: readonly string[];

  constructor(code: C, status: number, message: string, details: readonly string[] = []) {
    super(message);
    this.name = 'AppError';
    this.code = code;
    this.status = status;
    this.details = details;
  }
}

/** AppError factory for 400 validation failures. */
export const validationError = (details: readonly string[]): AppError =>
  new AppError(ERROR_CODES.VALIDATION, 400, 'The request contains invalid fields.', details);

/** AppError factory for 503 when the AI provider is unreachable. */
export const aiUnavailable = (): AppError =>
  new AppError(
    ERROR_CODES.AI_UNAVAILABLE,
    503,
    'AI is offline right now. Rule-based suggestions are available in the app.',
  );

/** AppError factory for 401 responses. */
export const unauthorized = (): AppError =>
  new AppError(ERROR_CODES.UNAUTHORIZED, 401, 'A valid session is required.');

export interface ErrorBody {
  readonly error: {
    readonly code: string;
    readonly message: string;
    readonly requestId?: string;
  };
}

/** Converts any thrown value into the single API error shape. */
export function toErrorBody(error: unknown, requestId: string): ErrorBody {
  if (error instanceof AppError) {
    const message =
      error.details.length > 0 ? `${error.message} ${error.details.join(' ')}` : error.message;
    return {
      error: {
        code: error.code,
        message,
        requestId,
      },
    };
  }
  return {
    error: {
      code: ERROR_CODES.INTERNAL,
      message: 'Something went wrong. Please try again.',
      requestId,
    },
  };
}
