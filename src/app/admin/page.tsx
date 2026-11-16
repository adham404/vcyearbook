import { Suspense } from "react";
import { connection } from "next/server";
import type { Metadata } from "next";
import { Masthead } from "@/components/Masthead";
import { Portrait } from "@/components/StudentCard";
import { students } from "@/data/students";
import { isAdmin } from "@/lib/admin-auth";
import { listSubmissions, type Submission } from "@/lib/submissions";
import { approve, logout, reject } from "./actions";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = { title: "Admin · VC Class of 2019", robots: { index: false } };

function SubmissionTile({ sub }: { sub: Submission }) {
  return (
    <div className={`sub ${sub.status}`}>
      <a href={sub.url} target="_blank" rel="noreferrer">
        <Portrait src={sub.filePath} alt={`Submission for ${sub.studentName}`} />
      </a>
      <span className={`badge ${sub.status}`}>{sub.status}</span>
      <span>{sub.createdAt.toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" })}</span>
      <div className="actions">
        {sub.status !== "approved" && (
          <form action={approve}>
            <input type="hidden" name="id" value={sub.id} />
            <button className="button" type="submit">
              Approve
            </button>
          </form>
        )}
        {sub.status !== "rejected" && (
          <form action={reject}>
            <input type="hidden" name="id" value={sub.id} />
            <button className="button danger" type="submit">
              Reject
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

async function AdminContent() {
  await connection();
  if (!(await isAdmin())) {
    return (
      <section className="panel">
        <h2>Admin</h2>
        <p className="lead">Review and approve submitted yearbook photos.</p>
        <LoginForm />
      </section>
    );
  }

  const subs = await listSubmissions();
  const byStudent = Map.groupBy(subs, (s) => s.studentId);
  const pending = subs.filter((s) => s.status === "pending").length;

  return (
    <section className="panel wide">
      <div className="toolbar">
        <h2>Photo submissions</h2>
        <form action={logout}>
          <button className="button secondary" type="submit">
            Sign out
          </button>
        </form>
      </div>
      <p className="lead">
        {subs.length} submission(s) from {byStudent.size} student(s), {pending} pending. Approving a photo makes it the
        one shown in the yearbook; approving another later replaces it.
      </p>
      {[...byStudent].map(([studentId, list]) => {
        const student = students.find((s) => s.id === studentId);
        return (
          <div key={studentId} className="student-group">
            <h3>{student?.name ?? list[0].studentName}</h3>
            <p className="meta">{student?.photo ? "Has an original yearbook photo" : "No original yearbook photo"}</p>
            <div className="subs">
              {list.map((sub) => (
                <SubmissionTile key={sub.id} sub={sub} />
              ))}
            </div>
          </div>
        );
      })}
    </section>
  );
}

export default function AdminPage() {
  return (
    <main className="page">
      <Masthead />
      <Suspense fallback={<p className="count">Loading&hellip;</p>}>
        <AdminContent />
      </Suspense>
    </main>
  );
}
