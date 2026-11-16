import { Suspense } from "react";
import { connection } from "next/server";
import { Masthead } from "@/components/Masthead";
import { StudentCard } from "@/components/StudentCard";
import { students } from "@/data/students";
import { getApprovedPhotos } from "@/lib/submissions";

async function Yearbook() {
  await connection();
  const approved = await getApprovedPhotos();
  return (
    <>
      <p className="count">{students.length} graduates</p>
      <div className="grid">
        {students.map((s) => (
          <StudentCard key={s.id} student={s} photo={approved[s.id] ?? s.photo} />
        ))}
      </div>
    </>
  );
}

export default function Home() {
  return (
    <main className="page">
      <Masthead />
      <Suspense fallback={<p className="count">Opening the yearbook&hellip;</p>}>
        <Yearbook />
      </Suspense>
    </main>
  );
}
