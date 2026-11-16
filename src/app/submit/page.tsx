import { Suspense } from "react";
import type { Metadata } from "next";
import { Masthead } from "@/components/Masthead";
import { SubmitForm } from "./SubmitForm";

export const metadata: Metadata = { title: "Submit a photo · VC Class of 2019" };

// The upload Server Action POSTs to this URL; Firebase Hosting serves static pages itself and
// never forwards those POSTs to the function, so this page must be server-rendered.
export const dynamic = "force-dynamic";

export default function SubmitPage() {
  return (
    <main className="page">
      <Masthead />
      <section className="panel">
        <h2>Submit your yearbook photo</h2>
        <p className="lead">
          Missing from the yearbook, or want a better picture? Pick your name and upload a portrait. It will appear
          once it has been approved.
        </p>
        <Suspense>
          <SubmitForm />
        </Suspense>
      </section>
    </main>
  );
}
