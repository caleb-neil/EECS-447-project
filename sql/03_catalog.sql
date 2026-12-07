-- fetchManagers (helper: librarians who manage an item)
-- $1 = media_id
SELECT l.admin_id, l.first_name, l.last_name
  FROM manages m
  JOIN librarian l ON l.admin_id = m.admin_id
 WHERE m.media_id = $1
 ORDER BY l.last_name, l.first_name;

-- searchItems (catalog search; every filter is optional)
-- $1 = title (or NULL), $2 = author (or NULL), $3 = isbn (or NULL),
-- $4 = media_type (or NULL), $5 = available only (true/false),
-- $6 = array of statuses (or NULL for any)
SELECT m.media_id, m.title, m.author, m.publisher,
       m.publication_date::text AS publication_date,
       m.media_type, m.status,
       m.date_added::text AS date_added,
       b.isbn,
       mg.issue_number, mg.volume, mg.frequency,
       (c.media_id IS NOT NULL) AS on_loan,
       c.due_date::text AS due_date
  FROM media_item m
  LEFT JOIN book b ON b.media_id = m.media_id
  LEFT JOIN magazine mg ON mg.media_id = m.media_id
  LEFT JOIN checkout c ON c.media_id = m.media_id AND c.return_date IS NULL
 WHERE ($1::text IS NULL OR m.title ILIKE '%' || $1 || '%')
   AND ($2::text IS NULL OR m.author ILIKE '%' || $2 || '%')
   AND ($3::text IS NULL OR b.isbn = $3)
   AND ($4::text IS NULL OR m.media_type = $4)
   AND ($5::boolean IS NOT TRUE OR (m.status = 'circulating' AND c.media_id IS NULL))
   AND ($6::text[] IS NULL OR m.status = ANY($6))
 ORDER BY m.title, m.media_id
 LIMIT 200;

-- getItem (one item; the backend also runs fetchManagers for it)
-- $1 = media_id
SELECT m.media_id, m.title, m.author, m.publisher,
       m.publication_date::text AS publication_date,
       m.media_type, m.status,
       m.date_added::text AS date_added,
       b.isbn,
       mg.issue_number, mg.volume, mg.frequency,
       (c.media_id IS NOT NULL) AS on_loan,
       c.due_date::text AS due_date
  FROM media_item m
  LEFT JOIN book b ON b.media_id = m.media_id
  LEFT JOIN magazine mg ON mg.media_id = m.media_id
  LEFT JOIN checkout c ON c.media_id = m.media_id AND c.return_date IS NULL
 WHERE m.media_id = $1;

-- createItem (transaction)
-- $1 = title, $2 = author, $3 = publisher, $4 = publication_date,
-- $5 = media_type, $6 = status
BEGIN;

INSERT INTO media_item
       (title, author, publisher, publication_date, media_type, status, date_added)
VALUES ($1, $2, $3, $4, $5, $6, CURRENT_DATE)
RETURNING media_id;

-- Then one of these, depending on media_type
-- (media_id = the id returned above):

-- book: $1 = isbn, $2 = media_id
INSERT INTO book (isbn, media_id) VALUES ($1, $2);

-- magazine: $1 = media_id, $2 = issue_number, $3 = volume, $4 = frequency
INSERT INTO magazine (media_id, issue_number, volume, frequency)
VALUES ($1, $2, $3, $4);

-- movie: $1 = media_id
INSERT INTO movie (media_id) VALUES ($1);

COMMIT;

-- updateItem (transaction)
-- $1 = media_id
BEGIN;

-- Lock the item. The backend refuses the update if media_type would change.
SELECT media_type FROM media_item WHERE media_id = $1 FOR UPDATE;

-- $1 = media_id, $2 = title, $3 = author, $4 = publisher,
-- $5 = publication_date, $6 = status
UPDATE media_item
   SET title = $2, author = $3, publisher = $4,
       publication_date = $5, status = $6
 WHERE media_id = $1;

-- Only for magazines:
-- $1 = media_id, $2 = issue_number, $3 = volume, $4 = frequency
UPDATE magazine
   SET issue_number = $2, volume = $3, frequency = $4
 WHERE media_id = $1;

COMMIT;

-- deleteItem (transaction; remove child rows first, then the item)
-- $1 = media_id
BEGIN;

DELETE FROM book     WHERE media_id = $1;
DELETE FROM magazine WHERE media_id = $1;
DELETE FROM movie    WHERE media_id = $1;
DELETE FROM manages  WHERE media_id = $1;
DELETE FROM media_item WHERE media_id = $1;

COMMIT;

-- setItemManagers (transaction; replace an item's list of managers)
BEGIN;

-- $1 = media_id
DELETE FROM manages WHERE media_id = $1;

-- Only if the new list is not empty:
-- $1 = array of admin_ids, $2 = media_id
INSERT INTO manages (admin_id, media_id)
SELECT DISTINCT unnest($1::int[]), $2;

-- Then the backend runs fetchManagers to return the new list.

COMMIT;
