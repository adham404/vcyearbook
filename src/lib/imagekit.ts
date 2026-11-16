import "server-only";
import ImageKit, { toFile } from "@imagekit/nodejs";

const client = new ImageKit({ privateKey: process.env.IMAGEKIT_PRIVATE_KEY });

export type UploadedPhoto = { fileId: string; filePath: string; url: string };

export async function uploadSubmissionPhoto(studentId: string, file: File): Promise<UploadedPhoto> {
  const ext = file.type === "image/png" ? "png" : file.type === "image/webp" ? "webp" : "jpg";
  const res = await client.files.upload({
    file: await toFile(Buffer.from(await file.arrayBuffer()), `${studentId}.${ext}`),
    fileName: `${studentId}.${ext}`,
    folder: `/vcyearbook/submissions/${studentId}`,
    useUniqueFileName: true,
    tags: ["submission", studentId],
  });
  if (!res.fileId || !res.filePath || !res.url) throw new Error("ImageKit upload returned no file");
  return { fileId: res.fileId, filePath: res.filePath, url: res.url };
}
