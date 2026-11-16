// One-off: upload the scraped original photos and site art to ImageKit.
// Usage: node --env-file=.env.local scripts/upload-originals.mjs <dir>
//   <dir>/students/<student-id>.jpg -> /vcyearbook/students/
//   <dir>/site/{crest.png,campus.jpg}  -> /vcyearbook/site/
import fs from "node:fs";
import path from "node:path";
import ImageKit from "@imagekit/nodejs";

const client = new ImageKit({ privateKey: process.env.IMAGEKIT_PRIVATE_KEY });
const root = process.argv[2];

for (const sub of ["students", "site"]) {
  const dir = path.join(root, sub);
  for (const name of fs.readdirSync(dir).sort()) {
    const res = await client.files.upload({
      file: fs.createReadStream(path.join(dir, name)),
      fileName: name,
      folder: `/vcyearbook/${sub}`,
      useUniqueFileName: false,
      overwriteFile: true,
    });
    console.log(res.filePath);
  }
}
