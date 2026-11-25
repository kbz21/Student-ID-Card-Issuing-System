# Student ID Card Issuing System - Database Design

## 1. Introduction

This document describes the database design for the Student ID Card Issuing System.

The database stores:

* Student information
* Registrar information
* OTP verification data
* Student uploaded photos
* ID card generation information

The system uses MariaDB as the relational database management system.

---

# 2. Database Overview

Database name:

```text
student_id_card_db
```

Main entities:

```text
Admin

Student

OTP

ID_Card
```

---

# 3. Entity Relationship Diagram

```text
+-------------+
|    Admin    |
+-------------+
| id          |
| username    |
| password    |
| role        |
+-------------+

        |
        |
        | creates OTP
        |
        v

+-------------+
|     OTP     |
+-------------+
| id          |
| code        |
| student_id  |
| created_at  |
| expires_at  |
| used        |
+-------------+

        |
        |
        | belongs to
        |
        v

+-------------+
|   Student   |
+-------------+
| id          |
| student_id  |
| first_name  |
| last_name   |
| department  |
| program     |
| year        |
| email       |
| phone       |
| photo_path  |
+-------------+

        |
        |
        | generates
        |
        v

+-------------+
|  ID_Card    |
+-------------+
| id          |
| student_id  |
| pdf_path    |
| created_at  |
+-------------+
```

---

# 4. Admin Table

## Table Name

```text
admins
```

Purpose:

Stores registrar/admin accounts.

Columns:

| Column     | Type      | Description           |
| ---------- | --------- | --------------------- |
| id         | BIGINT    | Primary key           |
| username   | VARCHAR   | Admin username        |
| password   | VARCHAR   | Encrypted password    |
| role       | VARCHAR   | User role             |
| created_at | TIMESTAMP | Account creation date |

---

Example:

```text
admins

1
registrar
$2a$10$encrypted_password
ADMIN
```

---

# 5. Student Table

## Table Name

```text
students
```

Purpose:

Stores official student information.

Columns:

| Column     | Type      | Description             |
| ---------- | --------- | ----------------------- |
| id         | BIGINT    | Primary key             |
| student_id | VARCHAR   | University student ID   |
| first_name | VARCHAR   | Student first name      |
| last_name  | VARCHAR   | Student last name       |
| department | VARCHAR   | Department              |
| program    | VARCHAR   | Study program           |
| year       | INT       | Academic year           |
| email      | VARCHAR   | Email address           |
| phone      | VARCHAR   | Phone number            |
| photo_path | VARCHAR   | Uploaded image location |
| created_at | TIMESTAMP | Creation date           |
| updated_at | TIMESTAMP | Last update             |

---

Example:

```text
students

1
UGR/1234/25
Kibrom
Zewdu
Software Engineering
Computer Science
3
student@email.com
photo/kibrom.jpg
```

---

# 6. OTP Table

## Table Name

```text
otps
```

Purpose:

Stores one-time verification codes.

Columns:

| Column     | Type      | Description     |
| ---------- | --------- | --------------- |
| id         | BIGINT    | Primary key     |
| student_id | BIGINT    | Related student |
| otp_code   | VARCHAR   | OTP value       |
| created_at | TIMESTAMP | Creation time   |
| expires_at | TIMESTAMP | Expiration time |
| used       | BOOLEAN   | Usage status    |
| attempts   | INT       | Failed attempts |

---

Example:

```text
otps

1
Student: 1
482913
2026-07-22 10:00
2026-07-22 10:10
false
0
```

---

# 7. ID Card Table

## Table Name

```text
id_cards
```

Purpose:

Stores generated ID card information.

Columns:

| Column       | Type      | Description       |
| ------------ | --------- | ----------------- |
| id           | BIGINT    | Primary key       |
| student_id   | BIGINT    | Student reference |
| pdf_path     | VARCHAR   | PDF file location |
| generated_at | TIMESTAMP | Generation date   |

---

# 8. Relationships

## Admin and OTP

Relationship:

```text
Admin

1

|

Many

OTP
```

One registrar can generate many OTP codes.

---

## Student and OTP

Relationship:

```text
Student

1

|

Many

OTP
```

A student can have multiple OTP records over time, but only one active OTP.

---

## Student and ID Card

Relationship:

```text
Student

1

|

1

ID Card
```

A student has one official ID card.

---

# 9. Database Constraints

## Student

* student_id must be unique
* email should be unique
* required fields cannot be empty

---

## OTP

* OTP code must be temporary
* Used OTP cannot be reused
* Expired OTP cannot be accepted

---

## Admin

* Username must be unique
* Password must be encrypted

---

# 10. Indexing

Recommended indexes:

```text
students.student_id

students.email

otps.otp_code
```

Purpose:

Improve search and verification speed.

---

# 11. Future Database Improvements

Possible additions:

* Student photo approval table
* Audit log table
* Notification table
* QR code verification table
* Digital signature records
