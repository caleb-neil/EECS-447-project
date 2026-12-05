// Input cleaning and validation that follows the Part 4 data dictionary.
// The frontend uses it for instant feedback; the backend runs it again,
// because anyone can call the API without going through the frontend.
//
// Each validateX function returns an object of { field: message }.
// An empty object means the input is valid.

import {
  ACCOUNT_STATUSES,
  FREQUENCIES,
  ITEM_STATUSES,
  LIBRARIAN_ROLES,
  LIMITS,
  MAX_INT,
  MEDIA_TYPES,
  MIN_PASSWORD_LENGTH,
} from "./schema.js";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export const hasErrors = (errors) => Object.keys(errors).length > 0;

// ---------- normalizers ----------

// Trimmed string; empty becomes null (the dictionary says NULL, never "").
export function cleanText(value) {
  if (value === undefined || value === null) return null;
  const v = String(value).trim();
  return v === "" ? null : v;
}

export const normalizeEmail = (value) => (cleanText(value) ?? "").toLowerCase();

// Stored ISBNs have no spaces or hyphens.
export const normalizeIsbn = (value) => String(value ?? "").replace(/[\s-]/g, "");

function toInt(value) {
  if (value === "" || value === null || value === undefined) return null;
  const n = Number(value);
  return Number.isInteger(n) ? n : NaN;
}

// Today as YYYY-MM-DD in local time.
export function todayIso() {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

// ---------- single-value checks ----------

export function isValidIsbn13(isbn) {
  if (!/^97[89]\d{10}$/.test(isbn)) return false;
  let sum = 0;
  for (let i = 0; i < 12; i++) sum += Number(isbn[i]) * (i % 2 === 0 ? 1 : 3);
  return (10 - (sum % 10)) % 10 === Number(isbn[12]);
}

export function isValidDate(value) {
  if (typeof value !== "string" || !DATE_RE.test(value)) return false;
  const d = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === value && value >= "1000-01-01";
}

export const isPositiveInt = (n) => Number.isInteger(n) && n >= 1 && n <= MAX_INT;

function checkText(errors, field, value, max, label, required = true) {
  const v = cleanText(value);
  if (v === null) {
    if (required) errors[field] = `${label} is required.`;
  } else if (v.length > max) {
    errors[field] = `${label} must be at most ${max} characters.`;
  }
}

function checkOneOf(errors, field, value, allowed, label) {
  if (!allowed.includes(value)) errors[field] = `${label} must be one of: ${allowed.join(", ")}.`;
}

function checkDate(errors, field, value, label, { required = true, notFuture = false } = {}) {
  const v = cleanText(value);
  if (v === null) {
    if (required) errors[field] = `${label} is required.`;
  } else if (!isValidDate(v)) {
    errors[field] = `${label} must be a valid date.`;
  } else if (notFuture && v > todayIso()) {
    errors[field] = `${label} cannot be in the future.`;
  }
}

function checkPositiveInt(errors, field, value, label) {
  if (!isPositiveInt(toInt(value))) errors[field] = `${label} must be a whole number of 1 or more.`;
}

function checkEmail(errors, field, value) {
  const v = normalizeEmail(value);
  if (!v) errors[field] = "Email is required.";
  else if (v.length < 3 || v.length > LIMITS.email || !EMAIL_RE.test(v)) errors[field] = "Enter a valid email address.";
}

function checkPassword(errors, field, value) {
  if (typeof value !== "string" || value.length < MIN_PASSWORD_LENGTH) {
    errors[field] = `Password must be at least ${MIN_PASSWORD_LENGTH} characters.`;
  }
}

// ---------- MEDIA_ITEM + subtype ----------

// Cleans a media item form/body into the shape the API uses.
export function cleanItem(body = {}) {
  const item = {
    title: cleanText(body.title),
    author: cleanText(body.author),
    publisher: cleanText(body.publisher),
    publication_date: cleanText(body.publication_date),
    media_type: cleanText(body.media_type),
    status: cleanText(body.status) ?? "circulating",
  };
  if (item.media_type === "book") item.isbn = normalizeIsbn(body.isbn);
  if (item.media_type === "magazine") {
    item.issue_number = toInt(body.issue_number);
    item.volume = toInt(body.volume);
    item.frequency = cleanText(body.frequency);
  }
  return item;
}

// isNew: media_type and ISBN can only be set when the item is created.
export function validateItem(item, { isNew }) {
  const errors = {};
  checkText(errors, "title", item.title, LIMITS.title, "Title");
  checkText(errors, "author", item.author, LIMITS.author, "Author", false);
  checkText(errors, "publisher", item.publisher, LIMITS.publisher, "Publisher", false);
  checkDate(errors, "publication_date", item.publication_date, "Publication date", { required: false });
  checkOneOf(errors, "status", item.status, ITEM_STATUSES, "Status");
  checkOneOf(errors, "media_type", item.media_type, MEDIA_TYPES, "Media type");

  if (isNew && item.media_type === "book" && !isValidIsbn13(normalizeIsbn(item.isbn))) {
    errors.isbn = "ISBN must be 13 digits starting with 978 or 979, with a valid check digit.";
  }
  if (item.media_type === "magazine") {
    checkPositiveInt(errors, "issue_number", item.issue_number, "Issue number");
    checkPositiveInt(errors, "volume", item.volume, "Volume");
    checkOneOf(errors, "frequency", item.frequency, FREQUENCIES, "Frequency");
  }
  return errors;
}

// ---------- PATRON / LIBRARIAN ----------

// kind: "patron" | "librarian". Keeps only that table's fields.
export function cleanPerson(body = {}, kind) {
  const person = {
    first_name: cleanText(body.first_name),
    last_name: cleanText(body.last_name),
    email: normalizeEmail(body.email),
  };
  if (kind === "patron") {
    person.phone = cleanText(body.phone);
    if (body.account_status !== undefined) person.account_status = cleanText(body.account_status);
  } else {
    person.role = cleanText(body.role);
    person.hire_date = cleanText(body.hire_date);
  }
  if (typeof body.password === "string" && body.password !== "") person.password = body.password;
  return person;
}

// kind: "patron" | "librarian". isNew: a password is required on create.
export function validatePerson(person, { kind, isNew }) {
  const errors = {};
  checkText(errors, "first_name", person.first_name, LIMITS.name, "First name");
  checkText(errors, "last_name", person.last_name, LIMITS.name, "Last name");
  checkEmail(errors, "email", person.email);
  if (isNew || person.password !== undefined) checkPassword(errors, "password", person.password);

  if (kind === "patron") {
    checkText(errors, "phone", person.phone, LIMITS.phone, "Phone", false);
    if (person.account_status !== undefined) {
      checkOneOf(errors, "account_status", person.account_status, ACCOUNT_STATUSES, "Account status");
    }
  } else {
    checkOneOf(errors, "role", person.role, LIBRARIAN_ROLES, "Role");
    checkDate(errors, "hire_date", person.hire_date, "Hire date", { notFuture: true });
  }
  return errors;
}

// What a patron may change about themselves: names and phone only.
export function cleanProfile(body = {}) {
  return {
    first_name: cleanText(body.first_name),
    last_name: cleanText(body.last_name),
    phone: cleanText(body.phone),
  };
}

export function validateProfile(profile) {
  const errors = {};
  checkText(errors, "first_name", profile.first_name, LIMITS.name, "First name");
  checkText(errors, "last_name", profile.last_name, LIMITS.name, "Last name");
  checkText(errors, "phone", profile.phone, LIMITS.phone, "Phone", false);
  return errors;
}
