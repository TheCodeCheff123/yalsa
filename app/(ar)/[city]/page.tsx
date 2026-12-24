import { CityGuide } from "@/components/Guide";
import { cityDescription, cityOf, citySlugs, cityWords, pageMeta } from "@/lib/seo";

type Props = { params: Promise<{ city: string }> };
export const dynamicParams = false;
export const generateStaticParams = citySlugs;
export async function generateMetadata({ params }: Props) {
  const { city } = await params, c = cityOf(city)!;
  return pageMeta("ar", [city], cityWords(c).title, cityDescription(c));
}
export default async function Page({ params }: Props) {
  return <CityGuide city={cityOf((await params).city)!} l="ar" />;
}
