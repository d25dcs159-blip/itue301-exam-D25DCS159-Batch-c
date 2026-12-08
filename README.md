# MediSlot — Clinic Appointment Booking System (MERN)

A full-stack clinic appointment booking system built with MongoDB, Express.js, React, and Node.js.

## Scaling Analysis

In a multi-instance production deployment, in-memory `node-cache` must be replaced with a shared **Redis** cache across **stateless backend instances** so cache hits and invalidations remain consistent everywhere. In-process `EventEmitter` reminders should move to durable **message brokers** (such as RabbitMQ, Kafka, or BullMQ) so background jobs survive process restarts and retries. Because check-then-insert (`findOne` followed by `create`) can still suffer from **race conditions** under concurrent requests, slot protection should use **database-level atomic booking** (such as MongoDB partial unique indexes on `{ doctor, date, timeSlot }` where `status != 'cancelled'` or multi-document ACID transactions).
