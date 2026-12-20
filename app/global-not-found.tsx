import { metadataFor, Shell } from "@/components/Shell";
import "./globals.css";

export { viewport } from "@/components/Shell";
export const metadata = metadataFor("ar");

export default function NotFound() {
  return (
    <Shell locale="ar">
      <main className="grid min-h-dvh place-content-center gap-6 p-8 text-center">
        <p className="accent text-5xl">ضيّعت الدرب</p>
        <p dir="ltr" className="text-white/60">This page does not exist.</p>
        <a href="/" className="btn-gold mx-auto">ارجع للخريطة</a>
      </main>
    </Shell>
  );
}
