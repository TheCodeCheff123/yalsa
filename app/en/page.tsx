import { App } from "@/components/App";
import { T } from "@/lib/copy";
import { jsonLd, orgData, pageData, siteData } from "@/lib/seo";
import "leaflet/dist/leaflet.css";
import "maplibre-gl/dist/maplibre-gl.css";
import "remixicon/fonts/remixicon.css";

export default function Page() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(siteData("en"), orgData("en"), pageData("en", [], T.title.en, T.description.en)) }} />
      <App initialLocale="en" />
    </>
  );
}
