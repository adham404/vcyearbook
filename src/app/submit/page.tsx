import { Suspense } from "react";
import type { Metadata } from "next";
import { Masthead } from "@/components/Masthead";
import { SubmitForm } from "./SubmitForm";

export const metadata: Metadata = { title: "Submit a photo · VC Class of 2019" };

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
