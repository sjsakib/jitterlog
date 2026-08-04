-- Run against existing D1 databases to add shot detail columns
ALTER TABLE shots ADD COLUMN notes TEXT;
ALTER TABLE shots ADD COLUMN grinder TEXT;
ALTER TABLE shots ADD COLUMN machine TEXT;
ALTER TABLE shots ADD COLUMN temperature_celsius REAL;
