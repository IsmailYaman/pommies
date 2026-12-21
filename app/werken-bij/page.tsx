import type { Metadata } from "next";
import { getSite } from "@/sanity/fetch";
import { WerkenBijPagina } from "../site";

export const metadata: Metadata = {
  title: "Werken bij Pommies · Snackbar in Maassluis",
  description: "Kom werken bij Snackbar Pommies in Koningshoek, Maassluis. Bekijk de open vacatures en hoe je solliciteert.",
};

export default async function WerkenBij() {
  const data = await getSite();
  return <WerkenBijPagina data={data} />;
}
