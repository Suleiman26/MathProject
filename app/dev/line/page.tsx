/* Local-only preview of the shared number line step (src/components/line): one end, two ends, two steps, plain points.
   Shows "not found" on the live site (open locally and on preview links). */
import { notFound } from "next/navigation";
import LineLab from "@/dev/LineLab";

export default function Page() {
  if (process.env.VERCEL_ENV === "production") notFound();
  return <LineLab />;
}
