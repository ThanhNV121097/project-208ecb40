import { useContent } from "../editable";

/**
 * Where the business is, as a Google map of the address in content.json
 * (contact.address) — no key needed. Nothing shows without an address.
 * Give it a height through className; it fills its width.
 *
 * The map is asked for the STREET ADDRESS ALONE, at street zoom. With the
 * site's name in the query Google matched other businesses of that name and
 * centred the map on them: run 5eb5dd01's tea shop on Hàng Bông was pinned to
 * other tea rooms across the city until its design turn found out. A map in
 * the first screen passes loading="eager"; lower down it waits, and the
 * walk's shots load it before they photograph the page.
 */
export default function MapEmbed({ className = "h-80", loading = "lazy", zoom = 17, query }: {
  className?: string;
  loading?: "lazy" | "eager";
  /** What to look up when it should differ from the printed address: a
   *  district written the way the map's own data writes it. */
  query?: string;
  /** 17 is a street. An address that names only a district takes 14, so the
   *  whole district is in view whatever point the search lands on. */
  zoom?: number;
}) {
  const address = useContent("contact.address");
  if (!address) return null;
  const q = encodeURIComponent((query || address).trim());
  return (
    <iframe
      title={address}
      src={`https://www.google.com/maps?q=${q}&z=${zoom}&output=embed`}
      loading={loading}
      referrerPolicy="no-referrer-when-downgrade"
      className={`w-full rounded border-0 ${className}`}
    />
  );
}
