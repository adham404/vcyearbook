# Victoria College · Class of 2019 Yearbook

A Next.js (App Router, TypeScript) rebuild of the Class of '19 yearbook, formerly a Vue app at
yearbook19vc.web.app. Target domain: **class19vcyearbook.web.app** (Firebase project `class19vcyearbook`).

- `/`: the yearbook, 157 graduates. Photos are served from ImageKit with face-centred 4:5 crops.
- `/submit`: public form where a graduate picks their name and uploads a photo. The server uploads it to
  ImageKit (`/vcyearbook/submissions/<student-id>/`) and records a *pending* submission in Firestore.
- `/admin`: password-protected review page, grouped by student. **Approve** makes a photo the one shown in
  the yearbook (approving another later replaces it and puts the old one back to pending). **Reject** hides
  it; rejecting the photo currently shown reverts the student to their original photo, or to none.

## Data

| What | Where |
| --- | --- |
| Names and universities (scraped from the old site) | `src/data/students.ts` |
| Original portraits (140 of 157; 17 had none) | ImageKit `/vcyearbook/students/<student-id>.jpg` |
| Crest and campus backdrop | ImageKit `/vcyearbook/site/` |
| Submissions | Firestore `submissions/{id}`: `studentId, studentName, fileId, filePath, url, status, createdAt` |
| Approved photo per student | Firestore `photos/{studentId}`: `submissionId, fileId, filePath, approvedAt` |

Firestore is only accessed server-side with `firebase-admin`; `firestore.rules` denies all client access.

## Environment variables

Copy `.env.example` to `.env.local` and fill in the first four; put the emulator vars in `.env.development.local`:

| Variable | Purpose |
| --- | --- |
| `IMAGEKIT_PUBLIC_KEY` | ImageKit public key (Dashboard > Developer options) |
| `IMAGEKIT_PRIVATE_KEY` | ImageKit private key, server-only, used for uploads |
| `NEXT_PUBLIC_IMAGEKIT_URL_ENDPOINT` | e.g. `https://ik.imagekit.io/<your_id>` |
| `ADMIN_PASSWORD` | Password for `/admin` |
| `FIRESTORE_EMULATOR_HOST`, `GCLOUD_PROJECT` | Local only, in `.env.development.local` (never `.env.local`, which production also loads): point `firebase-admin` at the emulator |

Never commit `.env.local`.

## Local development

Requires Node 20+ and a Java runtime for the Firestore emulator (`brew install openjdk`).

```bash
npm install
npx firebase experiments:enable webframeworks   # once per machine
npm run emulators                               # terminal 1: Firestore emulator on :8080
npm run dev                                     # terminal 2: http://localhost:3000
```

`npm run check:approvals` runs a quick check of the approve/replace/reject logic against the emulator.

To run locally against the real Firestore instead, remove `.env.development.local` and provide
Application Default Credentials (`gcloud auth application-default login`).

### Re-uploading the original photos

`scripts/upload-originals.mjs <dir>` uploads `<dir>/students/*.jpg` and `<dir>/site/*` to ImageKit with
fixed file names (it overwrites). It's only needed if the ImageKit library is reset.

## Deployment (Firebase Hosting + Cloud Functions)

The project must be on the Blaze plan (server-side rendering runs as a Cloud Function).

1. Keep `IMAGEKIT_*`, `NEXT_PUBLIC_IMAGEKIT_URL_ENDPOINT` and `ADMIN_PASSWORD` in `.env.local`. The Firebase CLI copies
   every `.env*` file into the function and Next.js loads `.env.local` at runtime. That is why the emulator vars must
   stay in `.env.development.local`.
2. `npm run deploy` (Hosting + the SSR Cloud Function). Firestore rules: `npx firebase deploy --only firestore`.

   `npm run deploy` sets `IS_WEBPACK_TEST=1` so that Firebase's `next build` uses webpack. Turbopack builds
   reference `firebase-admin` through a hashed symlink in `.next/node_modules`, which Firebase's function upload
   drops, so production would fail with `Cannot find package 'firebase-admin-<hash>'`.

Notes:
- Firebase Hosting only forwards a cookie named `__session` to the backend, so the admin session uses that name.
- Uploads are capped at 8 MB (`serverActions.bodySizeLimit` is 10 MB).
