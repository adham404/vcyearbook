import Link from "next/link";
import { Image } from "@imagekit/next";
import { CREST } from "@/lib/ik";

export function Masthead() {
  return (
    <header className="masthead">
      <Image src={CREST} alt="Victoria College centenary crest" width={132} height={132} priority />
      <h1>Victoria College</h1>
      <div className="class-of">Class of 2019</div>
      <div className="rule">&#10022;</div>
      <p className="motto">Spirit Never Dies</p>
      <nav className="nav">
        <Link href="/">Yearbook</Link>
        <Link href="/submit">Submit a photo</Link>
      </nav>
    </header>
  );
}
