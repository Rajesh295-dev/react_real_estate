const databaseName =
  "reactestate_002_stage2b_" + new ObjectId().toString();

const testDB = db.getSiblingDB(databaseName);

function check(condition, message) {
  if (!condition) {
    throw new Error(message);
  }
}

testDB.createCollection("Post");
testDB.createCollection("SavedPost");

testDB.SavedPost.createIndex(
  { userId: 1, postId: 1 },
  { unique: true }
);

const propertyId = new ObjectId();
const rollbackPropertyId = new ObjectId();
const userId = new ObjectId();

testDB.Post.insertMany([
  { _id: propertyId, revision: 0 },
  { _id: rollbackPropertyId, revision: 0 }
]);

const sessionA = db.getMongo().startSession();
const sessionB = db.getMongo().startSession();

const a = sessionA.getDatabase(databaseName);
const b = sessionB.getDatabase(databaseName);

try {
  // Scenario 1: Deletion wins before a stale save.

  sessionA.startTransaction();
  sessionB.startTransaction();

  check(
    a.Post.findOne({ _id: propertyId }) !== null,
    "Save transaction could not read property"
  );

  check(
    b.Post.findOne({ _id: propertyId }) !== null,
    "Delete transaction could not read property"
  );

  b.SavedPost.deleteMany({ postId: propertyId });

  const deletion = b.Post.deleteOne({
    _id: propertyId
  });

  check(
    deletion.deletedCount === 1,
    "Property deletion failed"
  );

  sessionB.commitTransaction();

  print("PASS: Delete transaction committed first");

  let conflictDetected = false;

  try {
    a.Post.updateOne(
      { _id: propertyId },
      { $inc: { revision: 1 } }
    );
  } catch (error) {
    if (error.code !== 112) {
      throw error;
    }

    conflictDetected = true;
  }

  check(conflictDetected, "Expected stale save conflict");

  print("PASS: Stale save detected write conflict");

  try {
    sessionA.abortTransaction();
  } catch (error) {
    if (error.code !== 251) {
      throw error;
    }
  }

  sessionA.startTransaction();

  check(
    a.Post.findOne({ _id: propertyId }) === null,
    "Deleted property unexpectedly exists"
  );

  sessionA.abortTransaction();

  check(
    testDB.SavedPost.countDocuments({
      postId: propertyId
    }) === 0,
    "Orphaned association detected"
  );

  print("PASS: Fresh save rejected missing property");
  print("PASS: No orphan after deletion-first ordering");

  // Scenario 2: Abort reverses all transaction writes.

  sessionA.startTransaction();

  const updated = a.Post.updateOne(
    { _id: rollbackPropertyId },
    { $inc: { revision: 1 } }
  );

  check(
    updated.modifiedCount === 1,
    "Revision update failed"
  );

  a.SavedPost.insertOne({
    userId: userId,
    postId: rollbackPropertyId
  });

  check(
    a.SavedPost.countDocuments({
      postId: rollbackPropertyId
    }) === 1,
    "Transaction could not read its own insertion"
  );

  sessionA.abortTransaction();

  const restored = testDB.Post.findOne({
    _id: rollbackPropertyId
  });

  check(
    restored !== null && restored.revision === 0,
    "Parent revision was not restored"
  );

  check(
    testDB.SavedPost.countDocuments({
      postId: rollbackPropertyId
    }) === 0,
    "Aborted association still exists"
  );

  print("PASS: Aborted parent revision restored");
  print("PASS: Aborted association insertion reverted");
  print("PASS: Stage 2B transaction experiment");

} finally {
  sessionA.endSession();
  sessionB.endSession();

  print("Synthetic database retained: " + databaseName);
}
