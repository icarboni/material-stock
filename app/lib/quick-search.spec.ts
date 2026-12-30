import { expect, it } from "vitest";
import { findMatches, type SearchResult } from "./quick-search";

const entry = (group: SearchResult["group"], title: string, detail = ""): SearchResult => ({
  id: title,
  group,
  title,
  detail,
  to: "/",
});
const entries = [
  entry("Orders", "#1042", "Inés Duarte"),
  entry("Materials", "Colour ink"),
  entry("Materials", "Ink pad"),
  entry("Products", "Greeting card", "Single, Pack"),
  entry("Pages", "Planner"),
];
const find = (text: string) => findMatches(entries, text).map(({ title }) => title);

it("offers the pages before anything is typed", () => {
  expect(find(" ")).toEqual(["Planner"]);
});

it("puts titles that start with the text first", () => {
  expect(find("ink")).toEqual(["Ink pad", "Colour ink"]);
});

it("ignores accents, case, word order and the # of an order", () => {
  expect(find("INES")).toEqual(["#1042"]);
  expect(find("pack greeting")).toEqual(["Greeting card"]);
  expect(find("1042")).toEqual(["#1042"]);
});

it("finds nothing for unknown text", () => {
  expect(find("ink zebra")).toEqual([]);
});
