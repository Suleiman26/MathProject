/* Local-only preview of the shared graph step (src/components/graph): marking points on a plane, and its still picture.
   Shows "not found" on the live site (open locally and on preview links). */
import { notFound } from "next/navigation";
import GraphLab from "@/dev/GraphLab";

export default function Page() {
  if (process.env.VERCEL_ENV === "production") notFound();
  return <GraphLab />;
}
