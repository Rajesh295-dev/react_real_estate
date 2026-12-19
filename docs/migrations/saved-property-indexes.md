# Saved Property Index Migration

## Problem

Legacy MongoDB unique indexes prevented users from saving
multiple properties and prevented multiple users from
saving the same property.

The API returned Prisma error P2002 targeting
SavedPost_userId_key.

## Root Cause

Database index configuration had drifted from the
current Prisma schema.

## Remediation

Collection: realEstate.SavedPost

Retain:
- _id_ (unique)
- SavedPost_userId_postId_key (compound unique)

Remove obsolete unique indexes:
- SavedPost_userId_key
- SavedPost_postId_key

Create:
- SavedPost_postId_idx (postId ascending, non-unique)

## Migration Safety

Verify the target database and backup availability.
Verify the compound unique index is ready before
removing obsolete constraints.

No collection or document deletion is required.

## Validation

Local browser testing confirmed that multiple properties
can be saved under the same account and displayed in
the profile dashboard.

Additional acceptance tests:
- Save and unsave independently.
- Verify persistence after signing out and back in.
- Verify multiple accounts can save the same property.
- Verify duplicate user/property relationships are prevented.

## Deployment

Verify the expected indexes in each deployment database.
Do not assume application deployment automatically
updates MongoDB indexes.
