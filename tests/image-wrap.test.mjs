import assert from "node:assert/strict";
import test from "node:test";
import { wrapImageSpans } from "../src/image-wrap.ts";

const textLines = (spans, width) => wrapImageSpans(spans, width, () => 1)
  .map((line) => line.map((span) => span.text).join(""));

test("Chinese sentence-ending punctuation stays with the preceding character", () => {
  assert.deepEqual(textLines([{ text: "春天到了。" }], 4), ["春天到", "了。"]);
  assert.deepEqual(textLines([{ text: "春天到了？！" }], 4), ["春天到", "了？！"]);
});

test("line breaks respect punctuation even across Markdown styles", () => {
  const lines = wrapImageSpans([{ text: "春天到" }, { text: "了", bold: true }, { text: "。" }], 4, () => 1);
  assert.deepEqual(lines, [[{ text: "春天到" }], [{ text: "了", bold: true }, { text: "。" }]]);
  assert.deepEqual(textLines([{ text: "去散步（今天）" }], 4), ["去散步", "（今天）"]);
});

test("empty paragraphs and ordinary line breaks are preserved", () => {
  assert.deepEqual(textLines([{ text: "" }], 3), [""]);
  assert.deepEqual(textLines([{ text: "一二三四五" }], 3), ["一二三", "四五"]);
});
