-- Climbing Gym Database - MySQL 9 (also compatible with MySQL 8.0.16+).
-- Run this entire file, then 2_constraints.sql, then 3_insertion.sql.
-- WARNING: rerunning this file deletes all records in the four project tables.
-- Column names, types and optional fields match docs/climbing_gym_diagrams.pdf.
-- Keys, automatic identifiers and business rules are added in 2_constraints.sql.

CREATE DATABASE IF NOT EXISTS climbing_gym
    CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci;

USE climbing_gym;

-- Drop children before parents so foreign-key checks can remain enabled.
-- Dropping a table also drops its triggers.
DROP TABLE IF EXISTS `ClimbingAttempt`;
DROP TABLE IF EXISTS `Route`;
DROP TABLE IF EXISTS `User`;
DROP TABLE IF EXISTS `Gym`;

CREATE TABLE `User` (
    user_id           INTEGER NOT NULL,
    first_name        VARCHAR(50) NOT NULL,
    last_name         VARCHAR(50) NOT NULL,
    date_of_birth     DATE NOT NULL,
    email             VARCHAR(120) NOT NULL,
    phone_number      VARCHAR(25) NOT NULL,
    climbing_level    VARCHAR(20) NOT NULL,
    registration_date DATE NOT NULL,
    user_role         VARCHAR(20) NOT NULL
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;

CREATE TABLE `Gym` (
    gym_id         INTEGER NOT NULL,
    gym_name       VARCHAR(80) NOT NULL,
    street_address VARCHAR(150) NOT NULL,
    city           VARCHAR(60) NOT NULL,
    postal_code    VARCHAR(15) NOT NULL,
    country        VARCHAR(60) NOT NULL,
    phone_number   VARCHAR(25) NOT NULL,
    contact_email  VARCHAR(120) NOT NULL
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;

CREATE TABLE `Route` (
    route_id         INTEGER NOT NULL,
    gym_id           INTEGER NOT NULL,
    route_name       VARCHAR(80) NOT NULL,
    route_type       VARCHAR(20) NOT NULL,
    difficulty_level VARCHAR(20) NOT NULL,
    wall_profile     VARCHAR(20) NOT NULL,
    route_color      VARCHAR(30) NOT NULL,
    opening_date     DATE NOT NULL,
    removal_date     DATE NULL,
    route_status     VARCHAR(20) NOT NULL
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;

CREATE TABLE `ClimbingAttempt` (
    attempt_id           INTEGER NOT NULL,
    user_id              INTEGER NOT NULL,
    route_id             INTEGER NOT NULL,
    attempt_datetime     TIMESTAMP NOT NULL,
    result               VARCHAR(20) NOT NULL,
    duration_seconds     INTEGER NULL,
    perceived_difficulty INTEGER NULL,
    notes                VARCHAR(255) NULL
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;
