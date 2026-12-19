import { getSite } from "@/sanity/fetch";
import { Site } from "./site";

export default async function Home() {
  return <Site data={await getSite()} />;
}
