export interface TrashEntry {
  file: string;
  date: string;
  time: string;
  deletedAt: string;
  content: string;
  start: number;
  raw: string;
}

/** Read the Markdown format used by existing _trash.md files. */
export function parseTrash(raw: string): TrashEntry[] {
  const headers = Array.from(raw.matchAll(/^## 已删除 (\d{4}-\d{2}-\d{2} \d{2}:\d{2})[ \t]*\r?$/gm));
  return headers.flatMap((header, index) => {
    const start = header.index;
    const block = raw.slice(start, headers[index + 1]?.index ?? raw.length);
    const lines = block.split(/\r?\n/);
    const sourceIndex = lines.findIndex((line, i) => i > 0 && line.trim() !== "");
    const source = lines[sourceIndex]?.match(
      /^- 来源：`(.+)` · 原时间 (\d{4}-\d{2}-\d{2}) (\d{2}:\d{2})[ \t]*$/
    );
    if (!source) return [];

    const body = lines.slice(sourceIndex + 1);
    while (body.length && !body[body.length - 1].trim()) body.pop();
    if (body.some((line) => line.trim() && !line.startsWith("  "))) return [];
    const content = body.map((line) => line.slice(2)).join("\n");
    return [{
      file: source[1],
      date: source[2],
      time: source[3],
      deletedAt: header[1],
      content,
      start,
      raw: block,
    }];
  });
}

export function removeTrashEntry(raw: string, entry: TrashEntry): string | null {
  const end = entry.start + entry.raw.length;
  if (raw.slice(entry.start, end) !== entry.raw) return null;
  // Reject a match that is only a prefix of a record edited since selection.
  const suffix = raw.slice(end);
  if (suffix && !/^(?:\r?\n)*## 已删除 /.test(suffix)) return null;
  return raw.slice(0, entry.start) + raw.slice(end);
}
