CREATE TABLE IF NOT EXISTS reservations (
  id         BIGSERIAL    PRIMARY KEY,
  seat_id    TEXT         NOT NULL,
  user_id    TEXT         NOT NULL,
  created_at TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  CONSTRAINT reservations_seat_id_unique UNIQUE (seat_id)
);
