
-- Preserve Page Template's original creation record for BS-E04.
-- Separate the display ages of earlier fixture activities for BS-E02.
UPDATE activities
SET created_at = DATE_SUB(created_at, INTERVAL 400 DAY)
WHERE id BETWEEN 2 AND 12;
