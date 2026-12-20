import { T } from "@/lib/copy";
import type { Locale } from "@/lib/venues";

export function LangSwitch({ locale, setLocale }: { locale: Locale; setLocale: (l: Locale) => void }) {
  return (
    <div className="lang glass" role="group" aria-label={T.language[locale]} dir="ltr">
      <span className="lang-thumb" data-at={locale} />
      <button lang="en" aria-pressed={locale === "en"} onClick={() => setLocale("en")} aria-label="English">EN</button>
      <button lang="ar" aria-pressed={locale === "ar"} onClick={() => setLocale("ar")}>عربي</button>
    </div>
  );
}
