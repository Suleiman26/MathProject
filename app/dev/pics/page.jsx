/* Local-only contact sheet of the 20 picture kinds of the mode practice (fixes board #110).
   Shows "not found" on the live site (open locally and on preview links). */
import { notFound } from "next/navigation";
import PicsLab from "@/dev/PicsLab";

export default function Page() {
  if (process.env.VERCEL_ENV === "production") notFound();
  return <PicsLab />;
}
