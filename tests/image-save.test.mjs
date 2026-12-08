import assert from "node:assert/strict";
import test from "node:test";
import { androidImageOpener, androidPicturesWriter, saveMobileImage } from "../src/image-save.ts";
import { imageRasterScale, resolveImageTheme } from "../src/image-themes.ts";

const png = new File(["png bytes"], "memoria-test.png", { type: "image/png" });

test("Android writes the PNG to Pictures before considering the vault fallback", async () => {
  const result = await saveMobileImage(png, true, {
    savePictures: async (file) => {
      assert.equal(file, png);
      return `Pictures/Memoria/${file.name}`;
    },
    saveVault: async () => assert.fail("Public write succeeded"),
  });
  assert.deepEqual(result, { kind: "pictures", path: "Pictures/Memoria/memoria-test.png" });
});

test("failure to write Pictures returns the real vault location", async () => {
  const result = await saveMobileImage(png, true, {
    savePictures: async () => { throw new Error("Permission denied"); },
    saveVault: async (file) => `Memoria/exports/${file.name}`,
  });
  assert.deepEqual(result, { kind: "vault", path: "Memoria/exports/memoria-test.png" });
});

test("canceling the system sheet never writes a vault copy", async () => {
  const result = await saveMobileImage(png, false, {
    share: async () => { throw new DOMException("Canceled", "AbortError"); },
    saveVault: async () => assert.fail("User canceled"),
  });
  assert.deepEqual(result, { kind: "canceled" });
});

test("system sharing starts before the click handler yields and reports sharing only", async () => {
  let opened = false;
  const pending = saveMobileImage(png, false, {
    share: async (file) => { assert.equal(file, png); opened = true; },
    saveVault: async () => assert.fail("System sharing succeeded"),
  });
  assert.equal(opened, true);
  assert.deepEqual(await pending, { kind: "shared" });
});

test("the Android bridge receives PNG bytes in the public Pictures directory", async () => {
  const calls = [];
  const owner = { Capacitor: { Plugins: { Filesystem: { writeFile: async (options) => calls.push(options) } } } };
  const save = androidPicturesWriter(owner, (bytes) => Buffer.from(bytes).toString("base64"));
  assert.equal(await save(png), "Pictures/Memoria/memoria-test.png");
  assert.deepEqual(calls, [{
    path: "Pictures/Memoria/memoria-test.png",
    directory: "EXTERNAL_STORAGE",
    data: "cG5nIGJ5dGVz",
    recursive: true,
  }]);
});

test("the Android chooser receives the saved path with its original adapter receiver", async () => {
  const adapter = { open(path) { assert.equal(this, adapter); assert.equal(path, "Memoria/exports/test.png"); } };
  await androidImageOpener(adapter)("Memoria/exports/test.png");
  assert.equal(androidImageOpener({}), undefined);
});

test("existing themes still resolve and long notes fit the raster budget", () => {
  assert.equal(resolveImageTheme("kraft", false), "kraft");
  assert.equal(resolveImageTheme("auto", true), "charcoal");
  assert.equal(resolveImageTheme("blueprint", true), "blueprint");
  assert.equal(imageRasterScale(640, 600), 2);
  assert.ok(14_000 * imageRasterScale(640, 14_000) <= 8192);
});
