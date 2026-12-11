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
