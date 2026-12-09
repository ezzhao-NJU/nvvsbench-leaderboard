CREATE TABLE IF NOT EXISTS daily_visits (
  day TEXT NOT NULL,
  country TEXT NOT NULL,
  visits INTEGER NOT NULL CHECK (visits >= 0),
  PRIMARY KEY (day, country)
) WITHOUT ROWID;
