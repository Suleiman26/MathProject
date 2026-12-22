/* Local-only sheet of the geometry kit's story layer (wall, ladder, trees …; src/components/geo/ctx.js).
   Shows "not found" on the live site (open locally and on preview links). */
import { notFound } from "next/navigation";
import "@/styles/qt-geo-kit.css";
import GeoCtxLab from "@/dev/GeoCtxLab";

export default function Page() {
  if (process.env.VERCEL_ENV === "production") notFound();
  return <GeoCtxLab />;
}
