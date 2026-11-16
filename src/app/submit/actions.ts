"use server";

import { students } from "@/data/students";
import { uploadSubmissionPhoto } from "@/lib/imagekit";
import { createSubmission } from "@/lib/submissions";

export type SubmitState = { ok: boolean; message: string } | null;

const MAX_BYTES = 8 * 1024 * 1024;
const TYPES = ["image/jpeg", "image/png", "image/webp", "image/heic", "image/heif"];

export async function submitPhoto(_prev: SubmitState, formData: FormData): Promise<SubmitState> {
  const student = students.find((s) => s.id === formData.get("studentId"));
  const file = formData.get("photo");
  if (!student) return { ok: false, message: "Please choose your name from the list." };
  if (!(file instanceof File) || file.size === 0) return { ok: false, message: "Please choose a photo." };
  if (!TYPES.includes(file.type)) return { ok: false, message: "Photos must be JPEG, PNG, WebP or HEIC." };
  if (file.size > MAX_BYTES) return { ok: false, message: "That photo is over 8 MB. Please pick a smaller one." };

  try {
    const photo = await uploadSubmissionPhoto(student.id, file);
    await createSubmission(student.id, student.name, photo);
  } catch (err) {
    console.error("Photo submission failed", err);
    return { ok: false, message: "Something went wrong saving your photo. Please try again." };
  }
  return { ok: true, message: `Thank you! Your photo for ${student.name} is awaiting approval.` };
}
