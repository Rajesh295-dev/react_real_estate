function assertEqual(actual, expected) {
  if (actual !== expected) {
    throw new Error(
      `Assertion failed: expected ${expected}, received ${actual}`
    );
  }
}

const databaseName = "reactestate_002_stage2a_" + new ObjectId().toString();
const testDB = db.getSiblingDB(databaseName);

const propertyId = new ObjectId();
const userId = new ObjectId();

testDB.createCollection("Post");
testDB.createCollection("SavedPost");

testDB.SavedPost.createIndex(
  { userId: 1, postId: 1 },
  { unique: true }
);

testDB.Post.insertOne({
  _id: propertyId,
  revision: 0
});

const sessionA = db.getMongo().startSession();
const sessionB = db.getMongo().startSession();

const a = sessionA.getDatabase(databaseName);
const b = sessionB.getDatabase(databaseName);

let conflictDetected = false;

try {
  sessionA.startTransaction();
  sessionB.startTransaction();

  assert(a.Post.findOne({ _id: propertyId }));
  assert(b.Post.findOne({ _id: propertyId }));

  const updated = a.Post.updateOne(
    { _id: propertyId },
    { $inc: { revision: 1 } }
  );

  assertEqual(updated.modifiedCount, 1);

  a.SavedPost.insertOne({
    userId: userId,
    postId: propertyId
  });

  sessionA.commitTransaction();

  print("PASS: Save transaction committed");

  try {
    b.Post.deleteOne({ _id: propertyId });
  } catch (error) {
    if (error.code !== 112) {
      throw error;
    }

    conflictDetected = true;

    print("PASS: Stale deletion detected write conflict");
  }

  assert(conflictDetected, "Expected write conflict");

  try {
    sessionB.abortTransaction();
  } catch (error) {
    if (error.code !== 251) {
      throw error;
    }
  }

  sessionB.startTransaction();

  assert(b.Post.findOne({ _id: propertyId }));

  b.SavedPost.deleteMany({ postId: propertyId });

  const deleted = b.Post.deleteOne({
    _id: propertyId
  });

  assertEqual(deleted.deletedCount, 1);

  sessionB.commitTransaction();

  assertEqual(
    testDB.Post.countDocuments({ _id: propertyId }),
    0
  );

  assertEqual(
    testDB.SavedPost.countDocuments({ postId: propertyId }),
    0
  );

  print("PASS: Retried deletion removed property and associations");
  print("PASS: No orphaned saved properties");
  print("PASS: Stage 2A concurrency experiment");

} finally {
  sessionA.endSession();
  sessionB.endSession();

  print("Synthetic database retained: " + databaseName);
}
