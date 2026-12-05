// Errors that become JSON responses: { error: message, fields?: {...} }.

export class HttpError extends Error {
  constructor(status, message, fields) {
    super(message);
    this.status = status;
    this.fields = fields;
  }
}

export const badRequest = (message, fields) => new HttpError(400, message, fields);
export const notFound = (message = "Not found.") => new HttpError(404, message);
// Use for broken business rules, e.g. "This item is already on loan."
export const conflict = (message) => new HttpError(409, message);

// Thrown by every query function the team has not written yet.
export const notImplemented = (name) =>
  new HttpError(501, `${name}() is not implemented yet. Write its SQL in backend/src/queries.`);

// PostgreSQL error codes turned into friendly responses, so query functions
// can let constraint violations bubble up.
const PG_ERRORS = {
  23505: [409, "That record already exists."], // unique_violation (e.g. email, ISBN, one active loan)
  23503: [409, "This record is still referenced by other records."], // foreign_key_violation (ON DELETE RESTRICT)
  23514: [400, "A value breaks a database rule."], // check_violation
  23502: [400, "A required value is missing."], // not_null_violation
};

// Express error handler (must take 4 arguments).
// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  if (err instanceof HttpError) {
    return res.status(err.status).json({ error: err.message, fields: err.fields });
  }
  const pgError = PG_ERRORS[err.code];
  if (pgError) {
    return res.status(pgError[0]).json({ error: pgError[1], constraint: err.constraint });
  }
  console.error(err);
  res.status(500).json({ error: "Something went wrong on the server." });
}
