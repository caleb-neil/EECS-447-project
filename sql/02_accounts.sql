-- findPatronByEmail
-- Reasoning: Fetches the hash and status needed to authenticate a patron login.
-- $1 = email
SELECT patron_id, first_name, last_name, email, password_hash, account_status
  FROM patron
 WHERE email = $1;

-- findLibrarianByEmail
-- Reasoning: Fetches the hash and role needed to authenticate a staff login.
-- $1 = email
SELECT admin_id, first_name, last_name, email, password_hash, role
  FROM librarian
 WHERE email = $1;

-- getPatron
-- Reasoning: Returns a patron's profile without the password hash.
-- $1 = patron_id
SELECT patron_id, first_name, last_name, email, phone, account_status,
       membership_date::text AS membership_date
  FROM patron
 WHERE patron_id = $1;

-- updatePatronProfile (patron editing their own profile)
-- Reasoning: Lets patrons edit only safe fields, not email or status.
-- $1 = patron_id, $2 = first_name, $3 = last_name, $4 = phone
UPDATE patron
   SET first_name = $2, last_name = $3, phone = $4
 WHERE patron_id = $1
RETURNING patron_id, first_name, last_name, email, phone, account_status,
          membership_date::text AS membership_date;

-- listPatrons (search by name/email, optional status filter)
-- Reasoning: NULL params make each filter optional so one query covers all searches.
-- $1 = search text (or NULL for no search), $2 = account_status (or NULL for any)
SELECT patron_id, first_name, last_name, email, phone, account_status,
       membership_date::text AS membership_date
  FROM patron
 WHERE ($1::text IS NULL
        OR first_name ILIKE '%' || $1 || '%'
        OR last_name  ILIKE '%' || $1 || '%'
        OR email      ILIKE '%' || $1 || '%')
   AND ($2::text IS NULL OR account_status = $2)
 ORDER BY last_name, first_name;

-- createPatron
-- Reasoning: Inserts a patron with today as the membership date and returns the new row.
-- $1 = first_name, $2 = last_name, $3 = email, $4 = phone, $5 = password_hash
INSERT INTO patron (first_name, last_name, email, phone, password_hash, membership_date)
VALUES ($1, $2, $3, $4, $5, CURRENT_DATE)
RETURNING patron_id, first_name, last_name, email, phone, account_status,
          membership_date::text AS membership_date;

-- updatePatron (librarian editing a patron)
-- Reasoning: COALESCE keeps status and password unchanged when not supplied.
-- $1 = patron_id, $2 = first_name, $3 = last_name, $4 = email, $5 = phone,
-- $6 = account_status (NULL keeps current), $7 = password_hash (NULL keeps current)
UPDATE patron
   SET first_name     = $2,
       last_name      = $3,
       email          = $4,
       phone          = $5,
       account_status = COALESCE($6, account_status),
       password_hash  = COALESCE($7, password_hash)
 WHERE patron_id = $1
RETURNING patron_id, first_name, last_name, email, phone, account_status,
          membership_date::text AS membership_date;

-- listLibrarians
-- Reasoning: Lists all staff sorted by name for the admin screen.
SELECT admin_id, first_name, last_name, email, role, hire_date::text AS hire_date
  FROM librarian
 ORDER BY last_name, first_name;

-- createLibrarian
-- Reasoning: Inserts a staff account and returns it without the hash.
-- $1 = first_name, $2 = last_name, $3 = email, $4 = role, $5 = hire_date, $6 = password_hash
INSERT INTO librarian (first_name, last_name, email, role, hire_date, password_hash)
VALUES ($1, $2, $3, $4, $5, $6)
RETURNING admin_id, first_name, last_name, email, role, hire_date::text AS hire_date;

-- updateLibrarian
-- Reasoning: COALESCE keeps the existing password unless a new one is given.
-- $1 = admin_id, $2 = first_name, $3 = last_name, $4 = email, $5 = role,
-- $6 = hire_date, $7 = password_hash (NULL keeps current)
UPDATE librarian
   SET first_name    = $2,
       last_name     = $3,
       email         = $4,
       role          = $5,
       hire_date     = $6,
       password_hash = COALESCE($7, password_hash)
 WHERE admin_id = $1
RETURNING admin_id, first_name, last_name, email, role, hire_date::text AS hire_date;
