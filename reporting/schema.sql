CREATE TABLE IF NOT EXISTS misses (
 manufacturer TEXT NOT NULL, subtype TEXT NOT NULL, name TEXT NOT NULL,
 reports INTEGER NOT NULL DEFAULT 1, PRIMARY KEY (manufacturer,subtype)
);
