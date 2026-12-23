-- The person's own name, next to the username they log in with. Optional: older accounts have none until their
-- owner fills it in. A farmer's name is not stored here; it stays in the farmers table, its only home.
ALTER TABLE app_users ADD COLUMN full_name VARCHAR(150);
