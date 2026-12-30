import { expect, it } from "vitest";
import { toCsv } from "./csv";

it("quotes separators, quotes and line breaks", () => {
  expect(toCsv(["A", "B"], [["x, y", 'say "hi"\nthere']])).toBe(
    'A,B\r\n"x, y","say ""hi""\nthere"\r\n'
  );
});

it("writes dates, numbers and gaps plainly", () => {
  expect(toCsv(["D", "N", "E"], [[new Date("2026-03-05T10:00:00Z"), -1.5, null]])).toBe(
    "D,N,E\r\n2026-03-05,-1.5,\r\n"
  );
});

it.each(["=1+1", "+1", "-1", "@SUM(A1)"])("does not let %s run as a formula", (text) => {
  expect(toCsv(["A"], [[text]])).toBe(`A\r\n'${text}\r\n`);
});
