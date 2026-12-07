-- lockEligible (helper used inside createReservation and checkoutItem)
-- Reasoning: FOR UPDATE locks stop status changes while a loan or hold is being made.
-- Locks the patron and the item. The backend then checks that the patron is
-- 'active' and the item is 'circulating'.
-- $1 = patron_id
SELECT account_status FROM patron WHERE patron_id = $1 FOR UPDATE;

-- $1 = media_id
SELECT status FROM media_item WHERE media_id = $1 FOR UPDATE;

-- listPatronCheckouts
-- Reasoning: Shows a patron's loans, optionally only the open ones, newest first.
-- $1 = patron_id, $2 = active only (true/false)
SELECT c.checkout_id, c.media_id, m.title, m.media_type,
       c.patron_id, p.first_name || ' ' || p.last_name AS patron_name,
       c.checkout_date AT TIME ZONE 'UTC' AS checkout_date,
       c.due_date AT TIME ZONE 'UTC' AS due_date,
       c.return_date AT TIME ZONE 'UTC' AS return_date
  FROM checkout c
  JOIN media_item m ON m.media_id = c.media_id
  JOIN patron p ON p.patron_id = c.patron_id
 WHERE c.patron_id = $1 AND (NOT $2::boolean OR c.return_date IS NULL)
 ORDER BY c.checkout_date DESC, c.checkout_id DESC;

-- listPatronReservations
-- Reasoning: Shows all of a patron's holds, newest first.
-- $1 = patron_id
SELECT r.reservation_id, r.media_id, m.title, m.media_type,
       r.patron_id, p.first_name || ' ' || p.last_name AS patron_name,
       r.reservation_date AT TIME ZONE 'UTC' AS reservation_date, r.status
  FROM reservation r
  JOIN media_item m ON m.media_id = r.media_id
  JOIN patron p ON p.patron_id = r.patron_id
 WHERE r.patron_id = $1
 ORDER BY r.reservation_date DESC, r.reservation_id DESC;

-- createReservation (transaction; runs lockEligible first)
-- Reasoning: Blocks duplicate pending holds, then inserts and returns the joined row.
-- $1 = patron_id, $2 = media_id
BEGIN;

-- The backend refuses if this returns a row (already has a pending reservation).
SELECT reservation_id FROM reservation
 WHERE patron_id = $1 AND media_id = $2 AND status = 'pending';

WITH created AS (
  INSERT INTO reservation (patron_id, media_id, reservation_date, status)
  VALUES ($1, $2, clock_timestamp() AT TIME ZONE 'UTC', 'pending')
  RETURNING *
)
SELECT r.reservation_id, r.media_id, m.title, m.media_type,
       r.patron_id, p.first_name || ' ' || p.last_name AS patron_name,
       r.reservation_date AT TIME ZONE 'UTC' AS reservation_date, r.status
  FROM created r
  JOIN media_item m ON m.media_id = r.media_id
  JOIN patron p ON p.patron_id = r.patron_id;

COMMIT;

-- cancelReservation
-- Reasoning: Only pending holds owned by the patron can be cancelled.
-- $1 = patron_id, $2 = reservation_id
WITH cancelled AS (
  UPDATE reservation SET status = 'cancelled'
   WHERE patron_id = $1 AND reservation_id = $2 AND status = 'pending'
   RETURNING *
)
SELECT r.reservation_id, r.media_id, m.title, m.media_type,
       r.patron_id, p.first_name || ' ' || p.last_name AS patron_name,
       r.reservation_date AT TIME ZONE 'UTC' AS reservation_date, r.status
  FROM cancelled r
  JOIN media_item m ON m.media_id = r.media_id
  JOIN patron p ON p.patron_id = r.patron_id;

-- checkoutItem (transaction; runs lockEligible first)
-- Reasoning: Ensures the item is free, records the loan, and fulfils the patron's hold.
BEGIN;

-- The backend refuses if this returns a row (item already on loan).
-- $1 = media_id
SELECT checkout_id FROM checkout WHERE media_id = $1 AND return_date IS NULL;

-- $1 = patron_id, $2 = media_id, $3 = due_date
WITH created AS (
  INSERT INTO checkout (patron_id, media_id, checkout_date, due_date, return_date)
  VALUES ($1, $2, clock_timestamp() AT TIME ZONE 'UTC', $3::timestamptz AT TIME ZONE 'UTC', NULL)
  RETURNING *
)
SELECT c.checkout_id, c.media_id, m.title, m.media_type,
       c.patron_id, p.first_name || ' ' || p.last_name AS patron_name,
       c.checkout_date AT TIME ZONE 'UTC' AS checkout_date,
       c.due_date AT TIME ZONE 'UTC' AS due_date,
       c.return_date AT TIME ZONE 'UTC' AS return_date
  FROM created c
  JOIN media_item m ON m.media_id = c.media_id
  JOIN patron p ON p.patron_id = c.patron_id;

-- Fulfil the patron's pending reservation for this item, if any.
-- $1 = patron_id, $2 = media_id
UPDATE reservation SET status = 'fulfilled'
 WHERE patron_id = $1 AND media_id = $2 AND status = 'pending'
RETURNING reservation_id;

COMMIT;

-- checkinItem (transaction)
-- Reasoning: Closes the open loan and returns the next pending hold in FIFO order.
-- $1 = media_id
BEGIN;

-- Lock the item so this doesn't overlap with new loans or reservations.
SELECT media_id FROM media_item WHERE media_id = $1 FOR UPDATE;

-- The backend refuses if this returns no row (item not on loan).
WITH returned AS (
  UPDATE checkout SET return_date = clock_timestamp() AT TIME ZONE 'UTC'
   WHERE media_id = $1 AND return_date IS NULL
   RETURNING *
)
SELECT c.checkout_id, c.media_id, m.title, m.media_type,
       c.patron_id, p.first_name || ' ' || p.last_name AS patron_name,
       c.checkout_date AT TIME ZONE 'UTC' AS checkout_date,
       c.due_date AT TIME ZONE 'UTC' AS due_date,
       c.return_date AT TIME ZONE 'UTC' AS return_date
  FROM returned c
  JOIN media_item m ON m.media_id = c.media_id
  JOIN patron p ON p.patron_id = c.patron_id;

-- Next patron waiting for this item, if any.
SELECT r.reservation_id, r.media_id, m.title, m.media_type,
       r.patron_id, p.first_name || ' ' || p.last_name AS patron_name,
       r.reservation_date AT TIME ZONE 'UTC' AS reservation_date, r.status
  FROM reservation r
  JOIN media_item m ON m.media_id = r.media_id
  JOIN patron p ON p.patron_id = r.patron_id
 WHERE r.media_id = $1 AND r.status = 'pending'
 ORDER BY r.reservation_date, r.reservation_id
 LIMIT 1;

COMMIT;
