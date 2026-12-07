-- availableCopiesOfTitle (circulating copies not currently on loan)
-- Reasoning: NOT EXISTS excludes copies with an open loan.
-- $1 = title search text
SELECT m.media_id, m.title, m.author, m.media_type, b.isbn
  FROM media_item m
  LEFT JOIN book b ON b.media_id = m.media_id
 WHERE m.title ILIKE '%' || $1 || '%'
   AND m.status = 'circulating'
   AND NOT EXISTS (
     SELECT 1 FROM checkout c WHERE c.media_id = m.media_id AND c.return_date IS NULL
   )
 ORDER BY m.title, m.media_id;

-- overdueItems
-- Reasoning: Open loans past due, with days overdue rounded up.
SELECT c.checkout_id, c.media_id, m.title, c.patron_id,
       p.first_name || ' ' || p.last_name AS patron_name, p.email,
       c.checkout_date AT TIME ZONE 'UTC' AS checkout_date,
       c.due_date AT TIME ZONE 'UTC' AS due_date,
       CEIL(EXTRACT(EPOCH FROM ((now() AT TIME ZONE 'UTC') - c.due_date)) / 86400)::integer AS days_overdue
  FROM checkout c
  JOIN media_item m ON m.media_id = c.media_id
  JOIN patron p ON p.patron_id = c.patron_id
 WHERE c.return_date IS NULL AND c.due_date < (now() AT TIME ZONE 'UTC')
 ORDER BY c.due_date, c.checkout_id;

-- circulationReport (checkouts per item in a date range, both ends included)
-- Reasoning: Half-open range ending at to_date + 1 day includes the whole last day.
-- $1 = from date, $2 = to date
SELECT m.media_id, m.title, m.media_type, COUNT(*) AS checkout_count
  FROM checkout c
  JOIN media_item m ON m.media_id = c.media_id
 WHERE c.checkout_date >= $1::date
   AND c.checkout_date < ($2::date + INTERVAL '1 day')
 GROUP BY m.media_id, m.title, m.media_type
 ORDER BY checkout_count DESC, m.title, m.media_id;

-- activeReservations
-- Reasoning: All pending holds in queue order.
SELECT r.reservation_id, r.media_id, m.title, r.patron_id,
       p.first_name || ' ' || p.last_name AS patron_name,
       r.reservation_date AT TIME ZONE 'UTC' AS reservation_date
  FROM reservation r
  JOIN media_item m ON m.media_id = r.media_id
  JOIN patron p ON p.patron_id = r.patron_id
 WHERE r.status = 'pending'
 ORDER BY r.reservation_date, r.reservation_id;

-- magazinesByPublication
-- Reasoning: Inner join to magazine keeps only magazines, ordered by issue.
-- $1 = magazine title search text
SELECT m.media_id, m.title, m.publisher, m.publication_date::text AS publication_date,
       g.volume, g.issue_number, g.frequency
  FROM media_item m
  JOIN magazine g ON g.media_id = m.media_id
 WHERE m.media_type = 'magazine' AND m.title ILIKE '%' || $1 || '%'
 ORDER BY m.publication_date, g.volume, g.issue_number, m.media_id;

-- itemCountsByType
-- Reasoning: GROUP BY gives a simple inventory count per media type.
SELECT media_type, COUNT(*) AS item_count
  FROM media_item
 GROUP BY media_type
 ORDER BY media_type;

-- inactivePatrons (no checkout or reservation in the last N months, or never)
-- Reasoning: Unions loans and holds to find each patron's last activity; LEFT JOIN keeps never-active patrons.
-- $1 = months
WITH activity AS (
  SELECT patron_id, checkout_date AS activity_date FROM checkout
  UNION ALL
  SELECT patron_id, reservation_date AS activity_date FROM reservation
), latest AS (
  SELECT patron_id, MAX(activity_date) AS last_activity FROM activity GROUP BY patron_id
)
SELECT p.patron_id, p.first_name || ' ' || p.last_name AS patron_name,
       p.email, p.account_status, l.last_activity AT TIME ZONE 'UTC' AS last_activity
  FROM patron p
  LEFT JOIN latest l ON l.patron_id = p.patron_id
 WHERE l.last_activity IS NULL
    OR l.last_activity < (now() AT TIME ZONE 'UTC') - make_interval(months => LEAST($1::integer, 120000))
 ORDER BY l.last_activity NULLS FIRST, p.patron_id;
