import { CatGuide, PlaceGuide } from "@/components/Guide";
import { catDescription, catWords, innerSlugs, pageMeta, placeWords, resolve } from "@/lib/seo";

type Props = { params: Promise<{ city: string; slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = innerSlugs;
export async function generateMetadata({ params }: Props) {
  const { city, slug } = await params, at = resolve(city, slug)!;
  if (at.venue) { const w = placeWords(at.venue); return pageMeta("en", [city, slug], w.title, w.description); }
  return pageMeta("en", [city, slug], catWords(at.city, at.cat!).title, catDescription(at.city, at.cat!));
}
export default async function Page({ params }: Props) {
  const { city, slug } = await params, at = resolve(city, slug)!;
  return at.venue ? <PlaceGuide v={at.venue} l="en" /> : <CatGuide city={at.city} cat={at.cat!} l="en" />;
}
