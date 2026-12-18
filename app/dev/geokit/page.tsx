/* Local-only approval sheet of the geometry kit (qtypes geometry plan v2, batch K0a): every state, the longest
   expressions, a reflex angle, an outside altitude, the tab row in all three topics, one story drawn two ways.
   Shows "not found" on the live site (open locally and on preview links). */
import { notFound } from "next/navigation";
import "@/styles/qt-geo-kit.css";
import "@/styles/moretab.css";
import "@/styles/eqbox.css";
import "@/dev/geokit-lab.css";
import GeoKitLab from "@/dev/GeoKitLab";

export default function Page() {
  if (process.env.VERCEL_ENV === "production") notFound();
  return <GeoKitLab />;
}
