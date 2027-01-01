import assert from "node:assert/strict";
import test from "node:test";
import { getMobileControls, MobileFullscreen } from "../src/mobile-fullscreen.ts";

function createNavigation(...initialClasses) {
  const classes = new Set(initialClasses);
  const calls = [];
  const body = {
    classList: {
      contains: (name) => classes.has(name),
      toggle: (name, force) => force ? classes.add(name) : classes.delete(name),
    },
  };
  const navbar = {
    hideNavigation() {
      calls.push("hide");
      classes.add("is-hidden-nav");
    },
    restoreNavigation(animate) {
      calls.push(["restore", animate]);
      classes.delete("is-hidden-nav");
    },
  };
  return { classes, calls, body, navbar };
}

test("Memoria re-hides navigation if Obsidian restores it and restores it on exit", () => {
  const { classes, calls, body, navbar } = createNavigation("has-native-chrome");
  const fullscreen = new MobileFullscreen(body, navbar);
  fullscreen.update(true);
  fullscreen.update(true);
  assert.deepEqual(calls, ["hide"]);
  assert.ok(classes.has("memoria-mobile-fullscreen"));

  classes.delete("is-hidden-nav");
  fullscreen.update(true);
  assert.ok(classes.has("is-hidden-nav"));

  fullscreen.update(false);
  fullscreen.update(false);
  assert.deepEqual(calls, ["hide", "hide", ["restore", false]]);
  assert.deepEqual([...classes], ["has-native-chrome"]);
});

test("Memoria leaves navigation alone when Obsidian already hid it", () => {
  const { classes, calls, body, navbar } = createNavigation("is-hidden-nav");
  const fullscreen = new MobileFullscreen(body, navbar);
  fullscreen.update(true);
  fullscreen.update(false);
  assert.deepEqual(calls, []);
  assert.deepEqual([...classes], ["is-hidden-nav"]);
});

test("Memoria falls back when mobile navigation cannot be controlled", () => {
  const { classes, body, navbar } = createNavigation();
  assert.equal(getMobileControls({ mobileNavbar: navbar }), null);
  const fullscreen = new MobileFullscreen(body, {
    ...navbar,
    hideNavigation() {},
  });
  fullscreen.update(true);
  assert.deepEqual([...classes], []);
});
