-- One row per player per question per day.
CREATE TABLE IF NOT EXISTS guesses (
  day     INTEGER NOT NULL,  -- puzzle number
  q       INTEGER NOT NULL,  -- question index, 0-4
  player  TEXT    NOT NULL,  -- random id kept in the browser
  value   REAL    NOT NULL,
  score   INTEGER NOT NULL,
  created INTEGER NOT NULL,  -- ms since epoch
  PRIMARY KEY (day, q, player)
);

CREATE INDEX IF NOT EXISTS guesses_by_player ON guesses (day, player);
