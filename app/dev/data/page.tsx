/* Local-only preview of the shared data step (src/components/data): columns, cubes, dots.
   Shows "not found" on the live site (open locally and on preview links). */
import { notFound } from "next/navigation";
import DataLab from "@/dev/DataLab";

export default function Page() {
  if (process.env.VERCEL_ENV === "production") notFound();
  return <DataLab />;
}
