import { z } from "zod";

export const PageInfoSchema = z.object({
  hasNextPage: z.boolean(),
  endCursor: z.string().nullable(),
});

export interface Page<T> {
  nodes: T[];
  pageInfo: z.infer<typeof PageInfoSchema>;
}

/** Follows cursors until the last page and returns every node. */
export async function fetchAllPages<T>(
  fetchPage: (after: string | null) => Promise<Page<T>>
): Promise<T[]> {
  const nodes: T[] = [];
  let after: string | null = null;
  do {
    const page: Page<T> = await fetchPage(after);
    nodes.push(...page.nodes);
    after = page.pageInfo.hasNextPage ? page.pageInfo.endCursor : null;
  } while (after);
  return nodes;
}
