import { getSite } from "@/sanity/fetch";
import { restaurantJsonLd } from "@/lib/jsonld";
import { Site } from "./site";

export default async function Home() {
  const data = await getSite();
  const ld = JSON.stringify(restaurantJsonLd(data.settings ?? {})).replace(/</g, "\\u003c");
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld }} />
      <Site data={data} />
    </>
  );
}
