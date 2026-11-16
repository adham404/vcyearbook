// Runnable check of the submission/approval logic against the Firestore emulator.
// Usage: npm run emulators   (in another terminal), then: npm run check:approvals
import assert from "node:assert/strict";
import { db } from "@/lib/firestore";
import { approveSubmission, createSubmission, getApprovedPhotos, listSubmissions, rejectSubmission } from "@/lib/submissions";

assert.ok(process.env.FIRESTORE_EMULATOR_HOST, "Refusing to run without FIRESTORE_EMULATOR_HOST");
await db.recursiveDelete(db.collection("submissions"));
await db.recursiveDelete(db.collection("photos"));

const photo = (n: number) => ({ fileId: `f${n}`, filePath: `/vcyearbook/submissions/test/${n}.jpg`, url: `https://x/${n}.jpg` });
await createSubmission("test-girl", "Test Girl", photo(1));
await createSubmission("test-girl", "Test Girl", photo(2));
const [second, first] = await listSubmissions();

await approveSubmission(first.id);
assert.equal((await getApprovedPhotos())["test-girl"], photo(1).filePath);

await approveSubmission(second.id);
assert.equal((await getApprovedPhotos())["test-girl"], photo(2).filePath, "second approval replaces the first");
const statuses = Object.fromEntries((await listSubmissions()).map((s) => [s.fileId, s.status]));
assert.deepEqual(statuses, { f1: "pending", f2: "approved" });

await rejectSubmission(second.id);
assert.equal((await getApprovedPhotos())["test-girl"], undefined, "rejecting the shown photo removes it");

await db.recursiveDelete(db.collection("submissions"));
console.log("approval flow OK");
