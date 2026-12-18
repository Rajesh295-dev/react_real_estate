# SavedPost data model

User 1:N SavedPost; Post 1:N SavedPost. Required ObjectId foreign keys; pair unique. Preserve existing id and createdAt.

```prisma
model SavedPost {
  id String @id @default(auto()) @map("_id") @db.ObjectId
  user User @relation(fields: [userId], references: [id])
  post Post @relation(fields: [postId], references: [id])
  userId String @db.ObjectId
  postId String @db.ObjectId
  createdAt DateTime @default(now())
  @@unique([userId, postId])
  @@index([postId])
}
```

Inspect actual indexes and collection mapping before rehearsal. Inventory duplicates/orphans; stop if found. Seed old-schema synthetic data, record counts and indexes, rehearse transition in isolated replica set only, inspect resulting indexes and prove multi-user/multi-property behavior. Preserve pair uniqueness throughout. Rehearse restoration from synthetic snapshot; restoring old individual unique indexes after new valid relationships exist may fail, so do not assume rollback is reversible without data loss. Production transition requires separate approved runbook, backup and maintenance coordination. No production commands included.

## BR04 — Backend reconciliation

User and Post each retain `revision Int? @default(0)`. Missing/null values are treated as zero; valid integers range from 0 to 2147483647, with rollover to zero. Revisions are internal metadata. Composite SavedPost uniqueness remains. Account deletion removes saved associations transactionally only when no owned properties or chat memberships exist; otherwise HTTP 409 preserves dependencies. No new destructive cascades. Property and chat creation acquire User fences. Property deletion removes saved associations and PostDetail transactionally.
