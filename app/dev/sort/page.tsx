/* Local-only preview of the shared sorting step (src/components/sort): 2, 3, 4 boxes, an order, an order in a row.
   Shows "not found" on the live site (open locally and on preview links). */
import { notFound } from "next/navigation";
import SortLab from "@/dev/SortLab";

export default function Page() {
  if (process.env.VERCEL_ENV === "production") notFound();
  return <SortLab />;
}
