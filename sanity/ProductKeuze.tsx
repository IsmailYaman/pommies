import { useEffect, useState } from "react";
import { set, unset, useClient, useFormValue, type StringInputProps } from "sanity";
import { Select } from "@sanity/ui";
import { apiVersion } from "./env";

// Dropdown with the product names of the category chosen in the same tv block. Stores the name, because
// the onesix sync rebuilds product keys; a name that no longer exists in onesix is skipped on the tv.
export function ProductKeuze(props: StringInputProps) {
  const blokPad = props.path.slice(0, -3); // blokken[x].alleen[y].product -> blokken[x]
  const categorie = useFormValue([...blokPad, "categorie"]) as { _ref?: string } | undefined;
  const client = useClient({ apiVersion });
  const [namen, setNamen] = useState<string[]>([]);

  useEffect(() => {
    if (!categorie?._ref) return;
    client.fetch<string[]>(`*[_id == $id][0].producten[].naam`, { id: categorie._ref }).then((n) => setNamen(n ?? []));
  }, [client, categorie?._ref]);

  const waarde = props.value ?? "";
  const opties = waarde && !namen.includes(waarde) ? [waarde, ...namen] : namen;
  return (
    <Select
      value={waarde}
      disabled={!categorie?._ref}
      onChange={(e) => props.onChange(e.currentTarget.value ? set(e.currentTarget.value) : unset())}
    >
      <option value="">{categorie?._ref ? "Kies een product" : "Kies eerst een categorie"}</option>
      {opties.map((n) => (
        <option key={n} value={n}>{n}{namen.length && !namen.includes(n) ? " (niet meer in onesix)" : ""}</option>
      ))}
    </Select>
  );
}
