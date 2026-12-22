/* Local-only preview of the shared slider step (src/components/slide): the slider as the answer (graph, count) and as a source of facts.
   Shows "not found" on the live site (open locally and on preview links). */
import { notFound } from "next/navigation";
import SlideLab from "@/dev/SlideLab";

export default function Page() {
  if (process.env.VERCEL_ENV === "production") notFound();
  return <SlideLab />;
}
