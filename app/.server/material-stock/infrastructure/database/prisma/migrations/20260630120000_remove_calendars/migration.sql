-- Remove the advent-calendar feature: drop its tables and enums.
DROP TABLE IF EXISTS "calendar_expenses";
DROP TABLE IF EXISTS "calendars";

DROP TYPE IF EXISTS "Device";
DROP TYPE IF EXISTS "LockType";
DROP TYPE IF EXISTS "ProductCount";
