import test from "node:test";
import assert from "node:assert/strict";

import { parseTrash, removeTrashEntry } from "../src/trash.ts";

const header = "# Memoria 回收站\r\n\r\n> 删除记录\r\n";
const first = "\r\n## 已删除 2026-12-07 21:12\r\n\r\n- 来源：`Memoria/2025.md` · 原时间 2025-10-03 08:01\r\n  原笔记  \r\n\r\n    - [ ] 嵌套待办\r\n  ## 已删除 2020-01-01 00:00\r\n";
const second = "\r\n## 已删除 2026-12-09 03:40\r\n\r\n- 来源：`Memoria/2026.md` · 原时间 2026-12-08 16:15\r\n  第二条笔记\r\n";

test("reads legacy trash records without losing Markdown indentation or original date", () => {
  const [entry, other] = parseTrash(header + first + second);
  assert.equal(entry.file, "Memoria/2025.md");
  assert.equal(entry.date, "2025-10-03");
  assert.equal(entry.time, "08:01");
  assert.equal(entry.deletedAt, "2026-12-07 21:12");
  assert.equal(entry.content, "原笔记  \n\n  - [ ] 嵌套待办\n## 已删除 2020-01-01 00:00");
  assert.equal(other.content, "第二条笔记");
});

test("removes only the selected occurrence of two identical records", () => {
  const raw = header + first + second + first;
  const selected = parseTrash(raw)[2];
  const remaining = removeTrashEntry(raw, selected);
  assert.equal(remaining, header + first + second + "\r\n");
  assert.deepEqual(parseTrash(remaining).map(({ content }) => content), [selected.content, "第二条笔记"]);
});

test("does not remove a record when the selected block changed", () => {
  const raw = header + first + second;
  const selected = parseTrash(raw)[0];
  assert.equal(removeTrashEntry(raw.replace("原笔记", "已修改"), selected), null);
});
