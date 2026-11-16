import "server-only";
import { FieldValue, Timestamp } from "firebase-admin/firestore";
import { db } from "@/lib/firestore";
import type { UploadedPhoto } from "@/lib/imagekit";

// submissions/{id}: one per uploaded photo; a student can have many.
// photos/{studentId}: the approved photo currently shown in the yearbook.
const submissions = db.collection("submissions");
const photos = db.collection("photos");

export type Status = "pending" | "approved" | "rejected";

export type Submission = UploadedPhoto & {
  id: string;
  studentId: string;
  studentName: string;
  status: Status;
  createdAt: Date;
};

export async function createSubmission(studentId: string, studentName: string, photo: UploadedPhoto): Promise<void> {
  await submissions.add({ ...photo, studentId, studentName, status: "pending", createdAt: FieldValue.serverTimestamp() });
}

export async function listSubmissions(): Promise<Submission[]> {
  const snap = await submissions.orderBy("createdAt", "desc").get();
  return snap.docs.map((d) => {
    const data = d.data();
    return { ...(data as Omit<Submission, "id" | "createdAt">), id: d.id, createdAt: (data.createdAt as Timestamp).toDate() };
  });
}

/** Map of studentId -> ImageKit filePath of the approved photo. */
export async function getApprovedPhotos(): Promise<Record<string, string>> {
  const snap = await photos.get();
  return Object.fromEntries(snap.docs.map((d) => [d.id, d.get("filePath") as string]));
}

/** Approve a submission; any previously approved one for the same student goes back to pending. */
export async function approveSubmission(id: string): Promise<void> {
  await db.runTransaction(async (tx) => {
    const sub = await tx.get(submissions.doc(id));
    if (!sub.exists) throw new Error("Submission not found");
    const studentId = sub.get("studentId") as string;
    const current = await tx.get(photos.doc(studentId));
    const previousId = current.get("submissionId") as string | undefined;
    if (previousId && previousId !== id) tx.update(submissions.doc(previousId), { status: "pending" });
    tx.update(sub.ref, { status: "approved" });
    tx.set(photos.doc(studentId), {
      submissionId: id,
      fileId: sub.get("fileId"),
      filePath: sub.get("filePath"),
      approvedAt: FieldValue.serverTimestamp(),
    });
  });
}

/** Reject a submission; if it was the displayed photo, the student falls back to their original photo (or none). */
export async function rejectSubmission(id: string): Promise<void> {
  await db.runTransaction(async (tx) => {
    const sub = await tx.get(submissions.doc(id));
    if (!sub.exists) throw new Error("Submission not found");
    const photoRef = photos.doc(sub.get("studentId") as string);
    const current = await tx.get(photoRef);
    if (current.get("submissionId") === id) tx.delete(photoRef);
    tx.update(sub.ref, { status: "rejected" });
  });
}
