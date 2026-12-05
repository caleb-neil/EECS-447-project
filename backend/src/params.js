// Helpers for reading and checking URL/query/body values in routes.

import { isPositiveInt, isValidDate } from "../../shared/validate.js";
import { badRequest } from "./errors.js";

// A positive integer id such as media_id or patron_id.
export function parseId(value, label = "id") {
  const n = Number(value);
  if (!isPositiveInt(n)) throw badRequest(`${label} must be a positive whole number.`);
  return n;
}

// A YYYY-MM-DD date.
export function parseDate(value, label) {
  if (!isValidDate(value)) throw badRequest(`${label} must be a valid date (YYYY-MM-DD).`);
  return value;
}

// Throws a 400 with per-field messages when validation found problems.
export function assertValid(errors) {
  if (Object.keys(errors).length > 0) throw badRequest("Please fix the highlighted fields.", errors);
}
