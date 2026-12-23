/* Local-only preview of the drag step (src/components/geo/GeoDrag.jsx).
   Shows "not found" on the live site (open locally and on preview links). */
import { notFound } from "next/navigation";
import GeoDragLab from "@/dev/GeoDragLab";

export default function Page() {
  if (process.env.VERCEL_ENV === "production") notFound();
  return <GeoDragLab />;
}
