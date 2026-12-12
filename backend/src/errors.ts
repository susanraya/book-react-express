/**
 * Error codes the API's endpoints return.
 *
 * One constant per error, each with the HTTP status it answers with and a short,
 * user-facing message. Routes reuse these in their OpenAPI responses and handlers
 * reuse them when they are implemented, so the code and the message never drift apart.
 */
export interface ErrorCode {
  status: number;
  code: string;
  message: string;
}

/** Both email and password are required; one or both were left blank. */
export const SIGNUP_FIELDS_REQUIRED: ErrorCode = {
  status: 400,
  code: "signup_fields_required",
  message: "Both email and password are required.",
};

/** The submitted email is already registered to an account. */
export const EMAIL_ALREADY_IN_USE: ErrorCode = {
  status: 409,
  code: "email_already_in_use",
  message: "This email is already in use.",
};

/** Email or password did not match a registered account; which one is never revealed. */
export const SIGNIN_FAILED: ErrorCode = {
  status: 401,
  code: "signin_failed",
  message: "Sign-in failed. Check your email and password and try again.",
};

/** No valid session token was presented (missing, malformed or revoked). */
export const NOT_SIGNED_IN: ErrorCode = {
  status: 401,
  code: "not_signed_in",
  message: "You must be signed in.",
};

/** The submitted shelf name is longer than 100 characters. */
export const SHELF_NAME_TOO_LONG: ErrorCode = {
  status: 400,
  code: "shelf_name_too_long",
  message: "A shelf name may be at most 100 characters.",
};

/** The caller already has a shelf with this exact name. */
export const SHELF_NAME_ALREADY_IN_USE: ErrorCode = {
  status: 409,
  code: "shelf_name_already_in_use",
  message: "You already have a shelf with this name.",
};

/** The shelf does not exist, or exists but was created by someone else. */
export const SHELF_NOT_FOUND: ErrorCode = {
  status: 404,
  code: "shelf_not_found",
  message: "Shelf not found.",
};

/** The book does not exist, or exists but was created by someone else. */
export const BOOK_NOT_FOUND: ErrorCode = {
  status: 404,
  code: "book_not_found",
  message: "Book not found.",
};

/** The request to rename a shelf did not include a name. */
export const SHELF_NAME_REQUIRED: ErrorCode = {
  status: 400,
  code: "shelf_name_required",
  message: "A shelf name is required.",
};

/** The request to change a book's read status did not include it. */
export const BOOK_READ_STATUS_REQUIRED: ErrorCode = {
  status: 400,
  code: "book_read_status_required",
  message: "A read status is required.",
};
