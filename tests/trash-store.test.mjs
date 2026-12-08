import test from "node:test";
import assert from "node:assert/strict";
import { build } from "esbuild";

const bundle = await build({
  stdin: {
    contents: 'export { MemoStore } from "./src/store"; export { TFile } from "obsidian";',
    resolveDir: process.cwd(),
  },
  bundle: true,
  write: false,
  format: "esm",
  plugins: [{
    name: "mock-obsidian-vault",
    setup(builder) {
      builder.onResolve({ filter: /^obsidian$/ }, () => ({ path: "obsidian", namespace: "mock" }));
      builder.onLoad({ filter: /./, namespace: "mock" }, () => ({
        contents: `export class TFile {
          constructor(path) { this.path = path; this.name = path.split("/").pop(); this.extension = "md"; }
        }
        export const normalizePath = (path) => path;
        export const Notice = class {};`,
      }));
    },
  }],
});
const { MemoStore, TFile } = await import(`data:text/javascript;base64,${Buffer.from(bundle.outputFiles[0].text).toString("base64")}`);

const trashPath = "Memoria/_trash.md";
const oldPath = "Memoria/journal.md";
const yearPath = "Memoria/2025.md";
const header = "# Memoria 回收站\n";
const record = "\n## 已删除 2026-12-09 10:00\n\n- 来源：`Memoria/journal.md` · 原时间 2025-10-03 08:01\n  原笔记\n\n  - [ ] 待办\n";

function fakeStore(files, failWrite) {
  const data = new Map(Object.entries(files));
  const vault = {
    getAbstractFileByPath: (path) => data.has(path) ? new TFile(path) : null,
    read: async (file) => data.get(file.path),
    process: async (file, update) => {
      const content = update(data.get(file.path));
      if (file.path === failWrite) throw new Error("write failed");
      data.set(file.path, content);
      return content;
    },
    create: async (path, content) => {
      if (path === failWrite) throw new Error("write failed");
      data.set(path, content);
      return new TFile(path);
    },
  };
  return { store: new MemoStore({ vault }, { folder: "Memoria", archivedMemoKeys: [] }), data };
}

test("restores the memo to the original file and consumes the trash record", async () => {
  const { store, data } = fakeStore({ [trashPath]: header + record, [oldPath]: "# 2025\n\n## 2025-10-03\n\n- 09:00 Existing\n" });
  const [entry] = await store.getTrashEntries();
  assert.equal(await store.restoreTrashEntry(entry), true);
  assert.deepEqual(store.getAll().map(({ time, content }) => [time, content]), [
    ["09:00", "Existing"], ["08:01", "原笔记\n\n- [ ] 待办"],
  ]);
  assert.ok(data.get(oldPath).indexOf("- 08:01") < data.get(oldPath).indexOf("- 09:00"));
  assert.deepEqual(await store.getTrashEntries(), []);
  await assert.rejects(store.restoreTrashEntry(entry));
});

test("uses the year file when the original file is missing", async () => {
  const { store } = fakeStore({ [trashPath]: header + record });
  const [entry] = await store.getTrashEntries();
  await store.restoreTrashEntry(entry);
  assert.equal(store.getAll()[0].file, yearPath);
  assert.equal(store.getAll()[0].date, "2025-10-03");
});

test("keeps the trash record when restoring the memo fails", async () => {
  const { store, data } = fakeStore({ [trashPath]: header + record }, yearPath);
  const [entry] = await store.getTrashEntries();
  await assert.rejects(store.restoreTrashEntry(entry), /write failed/);
  assert.equal(data.get(trashPath), header + record);
  assert.equal(data.has(yearPath), false);
});
