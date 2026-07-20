-- ============================================================================
--  Artist Booking Platform - MySQL schema (relational data)
--  Tables: users, bookings, payments
--  Run automatically by `npm run seed`, or manually:
--    mysql -u root -p < scripts/schema.sql
-- ============================================================================

CREATE DATABASE IF NOT EXISTS artist_booking
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE artist_booking;

-- Order matters for FKs: drop children before parents.
DROP TABLE IF EXISTS payments;
DROP TABLE IF EXISTS bookings;
DROP TABLE IF EXISTS users;

CREATE TABLE users (
  id            INT PRIMARY KEY AUTO_INCREMENT,
  name          VARCHAR(255) NOT NULL,
  email         VARCHAR(255) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role          ENUM('artist', 'client') NOT NULL,
  created_at    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_users_email (email),
  KEY idx_users_role (role)
) ENGINE=InnoDB;

CREATE TABLE bookings (
  id          INT PRIMARY KEY AUTO_INCREMENT,
  artist_id   INT NOT NULL,
  client_id   INT NOT NULL,
  status      ENUM('pending', 'confirmed', 'in_progress', 'completed', 'cancelled')
                NOT NULL DEFAULT 'pending',
  amount      DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
  notes       TEXT NULL,
  event_start DATETIME NOT NULL,
  event_end   DATETIME NOT NULL,
  created_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_bookings_artist FOREIGN KEY (artist_id) REFERENCES users (id),
  CONSTRAINT fk_bookings_client FOREIGN KEY (client_id) REFERENCES users (id),
  KEY idx_bookings_artist_status (artist_id, status),
  KEY idx_bookings_artist_window (artist_id, event_start, event_end)
) ENGINE=InnoDB;

CREATE TABLE payments (
  id         INT PRIMARY KEY AUTO_INCREMENT,
  booking_id INT NOT NULL,
  amount     DECIMAL(10, 2) NOT NULL,
  status     ENUM('unpaid', 'paid', 'refunded') NOT NULL DEFAULT 'unpaid',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_payments_booking FOREIGN KEY (booking_id) REFERENCES bookings (id),
  KEY idx_payments_booking (booking_id)
) ENGINE=InnoDB;
