const suffix = new ObjectId().toString();
const databaseName = "reactestate_002_stage2d_" + suffix;
const recoveryName = "reactestate_002_recovery_" + suffix;

const testDB = db.getSiblingDB(databaseName);
const recoveryDB = db.getSiblingDB(recoveryName);

function check(condition, message) {
  if (!condition) {
    throw new Error(message);
  }
}

const userA = new ObjectId();
const userB = new ObjectId();
const postA = new ObjectId();
const postB = new ObjectId();

const fixtures = [
  { _id: new ObjectId(), userId: userA, postId: postA },
  { _id: new ObjectId(), userId: userA, postId: postB },
  { _id: new ObjectId(), userId: userB, postId: postA }
];

function createCorrectedIndexes(collection) {
  collection.createIndex(
    { userId: 1, postId: 1 },
    {
      unique: true,
      name: "SavedPost_userId_postId_key"
    }
  );

  collection.createIndex(
    { postId: 1 },
    { name: "SavedPost_postId_idx" }
  );
}

testDB.createCollection("SavedPost");
createCorrectedIndexes(testDB.SavedPost);

testDB.SavedPost.insertMany(fixtures);

check(
  testDB.SavedPost.countDocuments({}) === 3,
  "Fixture creation failed"
);

print("PASS: Valid many-to-many fixtures created");

// Capture synthetic logical snapshot.
const snapshot = EJSON.stringify(
  testDB.SavedPost.find({}).sort({ _id: 1 }).toArray()
);

print("PASS: Synthetic logical snapshot captured");

// Verify unsafe legacy index restoration.
for (const field of ["userId", "postId"]) {
  let rejected = false;

  try {
    testDB.SavedPost.createIndex(
      { [field]: 1 },
      {
        unique: true,
        name: "legacy_" + field + "_unique"
      }
    );
  } catch (error) {
    if (error.code !== 11000) {
      throw error;
    }

    rejected = true;
  }

  check(
    rejected,
    "Unsafe legacy index unexpectedly accepted: " + field
  );

  print("PASS: Legacy unique index rejected: " + field);
}

check(
  EJSON.stringify(
    testDB.SavedPost.find({}).sort({ _id: 1 }).toArray()
  ) === snapshot,
  "Failed index operation changed fixture data"
);

print("PASS: Original associations preserved");

// Restore into a separate synthetic database.
recoveryDB.createCollection("SavedPost");
createCorrectedIndexes(recoveryDB.SavedPost);

recoveryDB.SavedPost.insertMany(
  EJSON.parse(snapshot)
);

const restored = EJSON.stringify(
  recoveryDB.SavedPost.find({}).sort({ _id: 1 }).toArray()
);

check(restored === snapshot, "Snapshot recovery mismatch");

print("PASS: All snapshot records restored exactly");

// Verify restored uniqueness constraint.
let duplicateRejected = false;

try {
  recoveryDB.SavedPost.insertOne({
    userId: userA,
    postId: postA
  });
} catch (error) {
  if (error.code !== 11000) {
    throw error;
  }

  duplicateRejected = true;
}

check(duplicateRejected, "Duplicate association accepted");

check(
  recoveryDB.SavedPost.countDocuments({}) === 3,
  "Unexpected restored record count"
);

print("PASS: Restored composite uniqueness enforced");
print("PASS: Stage 2D logical recovery experiment");

print("Source database retained: " + databaseName);
print("Recovery database retained: " + recoveryName);
