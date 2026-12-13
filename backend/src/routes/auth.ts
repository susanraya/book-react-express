/**
 * Handlers for the Auth component's signup endpoint.
 */
import { Router } from "express";

import { ErrorOut, SignupIn, SignupOut } from "../api-models.js";
import { EMAIL_ALREADY_IN_USE, SIGNUP_FIELDS_REQUIRED } from "../errors.js";
import { registry } from "../openapi.js";
import { signup } from "../services/authService.js";

export const router = Router();

/** Create an account and start a session. Rejects blank fields (both required) and already-registered email (email already in use). */
registry.registerPath({
  method: "post",
  path: "/auth/signup",
  operationId: "post_auth_signup",
  summary:
    "Create an account and start a session. Rejects blank fields (both required) and already-registered email (email already in use).",
  request: {
    body: { content: { "application/json": { schema: SignupIn } } },
  },
  responses: {
    201: {
      description: "Account created and signed in.",
      content: { "application/json": { schema: SignupOut } },
    },
    [SIGNUP_FIELDS_REQUIRED.status]: {
      description: SIGNUP_FIELDS_REQUIRED.message,
      content: { "application/json": { schema: ErrorOut } },
    },
    [EMAIL_ALREADY_IN_USE.status]: {
      description: EMAIL_ALREADY_IN_USE.message,
      content: { "application/json": { schema: ErrorOut } },
    },
  },
});
router.post("/auth/signup", async (req, res) => {
  const parsed = SignupIn.safeParse(req.body);
  if (!parsed.success) {
    res.status(SIGNUP_FIELDS_REQUIRED.status).json({
      code: SIGNUP_FIELDS_REQUIRED.code,
      message: SIGNUP_FIELDS_REQUIRED.message,
    });
    return;
  }

  const result = await signup(parsed.data);
  if (!result.ok) {
    res
      .status(result.error.status)
      .json({ code: result.error.code, message: result.error.message });
    return;
  }

  res.status(201).json(result.value);
});
