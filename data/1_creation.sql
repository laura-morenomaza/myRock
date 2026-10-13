CREATE DATABASE IF NOT EXISTS myrock
    CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci;

USE myrock;

-- Drop children before parents so foreign-key checks can remain enabled.
DROP TABLE IF EXISTS `Equipment`;
DROP TABLE IF EXISTS `ClimbingAttempt`;
DROP TABLE IF EXISTS `Route`;
DROP TABLE IF EXISTS `User`;
DROP TABLE IF EXISTS `ClimbingArea`;

CREATE TABLE `User` (
    user_id           INTEGER NOT NULL,
    first_name        VARCHAR(50) NOT NULL,
    last_name         VARCHAR(50) NOT NULL,
    email             VARCHAR(120) NOT NULL,
    password_hash     VARCHAR(255) NULL,
    user_role         VARCHAR(20) NOT NULL DEFAULT 'climber',
    climbing_level    VARCHAR(20) NOT NULL,
    registration_date DATE NOT NULL
) ENGINE = InnoDB;

CREATE TABLE `ClimbingArea` (
    area_id   INTEGER NOT NULL,
    area_name VARCHAR(80) NOT NULL,
    area_type VARCHAR(20) NOT NULL,
    address   VARCHAR(150) NOT NULL,
    city      VARCHAR(60) NOT NULL,
    country   VARCHAR(60) NOT NULL,
    latitude  DECIMAL(9,6) NULL,
    longitude DECIMAL(9,6) NULL
) ENGINE = InnoDB;

CREATE TABLE `Route` (
    route_id         INTEGER NOT NULL,
    area_id           INTEGER NOT NULL,
    route_name       VARCHAR(80) NOT NULL,
    route_type       VARCHAR(20) NOT NULL,
    difficulty_level VARCHAR(20) NOT NULL,
    wall_profile     VARCHAR(20) NOT NULL,
    route_status     VARCHAR(20) NOT NULL
) ENGINE = InnoDB;

CREATE TABLE `ClimbingAttempt` (
    attempt_id           INTEGER NOT NULL,
    user_id              INTEGER NOT NULL,
    route_id             INTEGER NOT NULL,
    attempt_datetime     TIMESTAMP NOT NULL,
    result               VARCHAR(20) NOT NULL,
    duration_seconds     INTEGER NULL,
    perceived_difficulty INTEGER NULL,
    notes                VARCHAR(255) NULL
) ENGINE = InnoDB;

CREATE TABLE `Equipment` (
    equipment_id           INTEGER NOT NULL,
    area_id                 INTEGER NOT NULL,
    user_id                INTEGER NULL,
    equipment_type         VARCHAR(30) NOT NULL,
    equipment_weight       DECIMAL(6,3) NOT NULL,
    equipment_size         VARCHAR(30) NOT NULL,
    equipment_availability BOOLEAN NOT NULL,
    equipment_condition    VARCHAR(20) NOT NULL
) ENGINE = InnoDB;