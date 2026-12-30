export interface SearchResult {
  id: string;
  group: "Pages" | "Products" | "Materials" | "Orders";
  title: string;
  detail: string;
  to: string;
}

const PER_GROUP = 5;

/** Finds entries that contain every word. Titles that start with the text come first. */
export function findMatches(entries: SearchResult[], text: string): SearchResult[] {
  const query = normalize(text);
  const words = query.split(/\s+/).filter(Boolean);
  if (words.length === 0) return entries.filter(({ group }) => group === "Pages");

  const startsWithQuery = ({ title }: SearchResult) =>
    normalize(title).replace(/^#/, "").startsWith(query.replace(/^#/, ""));
  const matches = entries.filter(({ title, detail }) => {
    const content = normalize(`${title} ${detail}`);
    return words.every((word) => content.includes(word));
  });

  return (["Pages", "Products", "Materials", "Orders"] as const).flatMap((group) => {
    const inGroup = matches.filter((entry) => entry.group === group);
    return [
      ...inGroup.filter(startsWithQuery),
      ...inGroup.filter((entry) => !startsWithQuery(entry)),
    ].slice(0, PER_GROUP);
  });
}

/** Ignores case and accents. */
const normalize = (text: string) =>
  text.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase().trim();
