import { metadataFor, Shell } from "@/components/Shell";
import "../globals.css";

export { viewport } from "@/components/Shell";
export const metadata = metadataFor("en");

export default function Layout({ children }: { children: React.ReactNode }) {
  return <Shell locale="en">{children}</Shell>;
}
