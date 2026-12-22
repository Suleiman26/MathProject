/* Local-only preview of the tap step and the small figures of a card (src/components/geo/GeoTap.jsx, MiniFig.jsx).
   Shows "not found" on the live site (open locally and on preview links). */
import { notFound } from "next/navigation";
import GeoTapLab from "@/dev/GeoTapLab";

export default function Page() {
  if (process.env.VERCEL_ENV === "production") notFound();
  return <GeoTapLab />;
}
