export const MAX_POST_LENGTH = 280;

/**
 * Length as Postgres counts it for VARCHAR(280): Unicode code points, so an
 * emoji counts once rather than as two UTF-16 units.
 */
export function postLength(text: string): number {
  return [...text].length;
}

export type PostContentResult =
  { ok: true; content: string } | { ok: false; error: string };

export function validatePostContent(raw: unknown): PostContentResult {
  if (typeof raw !== "string") return { ok: false, error: "Post is empty." };

  const content = raw.trim();
  if (content.length === 0) return { ok: false, error: "Post is empty." };

  const length = postLength(content);
  if (length > MAX_POST_LENGTH) {
    return {
      ok: false,
      error: `Post is ${length} characters; the limit is ${MAX_POST_LENGTH}.`,
    };
  }

  return { ok: true, content };
}
