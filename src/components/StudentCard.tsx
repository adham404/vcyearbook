import Link from "next/link";
import { Image } from "@imagekit/next";
import { CREST } from "@/lib/ik";
import type { Student } from "@/data/students";

export function Portrait({ src, alt }: { src: string; alt: string }) {
  return (
    <div className="portrait">
      <Image
        src={src}
        alt={alt}
        fill
        sizes="(max-width: 520px) 50vw, 240px"
        transformation={[{ aspectRatio: "4-5", focus: "face" }]}
      />
    </div>
  );
}

export function StudentCard({ student, photo }: { student: Student; photo: string | null }) {
  return (
    <article className="card">
      {photo ? (
        <Portrait src={photo} alt={student.name} />
      ) : (
        <div className="portrait empty">
          <Image src={CREST} alt="" width={72} height={72} />
          <span>Portrait to come</span>
          <Link href={`/submit?student=${student.id}`}>Send us one</Link>
        </div>
      )}
      <h2>{student.name}</h2>
      {student.college && <p>{student.college}</p>}
    </article>
  );
}
