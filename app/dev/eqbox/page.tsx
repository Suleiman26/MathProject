/* Local-only preview of the shared equation tool EqBox (design/eq-tools/eqbox-spec.md): one live demo per config.
   Shows "not found" on the live site (open locally and on preview links). */
import { notFound } from "next/navigation";
import "@/styles/eqbox.css";
import EqBoxLab from "@/dev/EqBoxLab";

export default function Page() {
  if (process.env.VERCEL_ENV === "production") notFound();
  return <EqBoxLab />;
}
