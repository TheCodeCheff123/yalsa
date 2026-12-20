import { metadataFor, Shell } from "@/components/Shell";
import "leaflet/dist/leaflet.css";
import "maplibre-gl/dist/maplibre-gl.css";
import "remixicon/fonts/remixicon.css";
import "../globals.css";

export { viewport } from "@/components/Shell";
export const metadata = metadataFor("en");

export default function Layout({ children }: { children: React.ReactNode }) {
  return <Shell locale="en">{children}</Shell>;
}
