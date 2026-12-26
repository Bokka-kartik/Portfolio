import assert from "node:assert/strict";
import test from "node:test";
import { act, createElement } from "react";
import { createRoot } from "react-dom/client";
import { createRunnableDevEnvironment, resolveConfig } from "vite";

const config = await resolveConfig({ configFile: false, envDir: false, logLevel: "silent" }, "serve");
const env = createRunnableDevEnvironment("ssr", config, { hot: false });
await env.init();
const { default: ThemeProvider } = await env.runner.import("/src/contexts/ThemeProvider.jsx");
const { useTheme } = await env.runner.import("/src/contexts/useTheme.js");
await env.close();

function denied() {
  throw new Error("Storage denied");
}

const blockedReadWrites = [];
const saved = new Map([["theme", "dark"]]);
const working = {
  localStorage: { getItem: saved.get.bind(saved), setItem: saved.set.bind(saved) },
};

for (const [name, browser, initial, toggled] of [
  ["no storage", {}, "light", "dark"],
  ["a blocked getter", { get localStorage() { return denied(); } }, "light", "dark"],
  ["a blocked read", { localStorage: { getItem: denied, setItem: (...args) => blockedReadWrites.push(args) } }, "light", "dark"],
  ["a blocked write", { localStorage: { getItem: () => "dark", setItem: denied } }, "dark", "light"],
  ["working storage", working, "dark", "light"],
]) {
  test(`theme renders and toggles with ${name}`, async (t) => {
    // The consumer renders no DOM nodes. React only needs a root and event targets.
    globalThis.IS_REACT_ACT_ENVIRONMENT = true;
    globalThis.window = browser;
    window.HTMLIFrameElement = class {};
    globalThis.document = { documentElement: { dataset: {} }, addEventListener() {} };
    const root = createRoot({
      nodeType: 1, tagName: "DIV", ownerDocument: document, addEventListener() {},
    });
    t.after(async () => {
      await act(() => root.unmount());
      delete globalThis.window;
      delete globalThis.document;
      delete globalThis.IS_REACT_ACT_ENVIRONMENT;
    });

    let current;
    function Consumer() {
      current = useTheme();
      return null;
    }

    await act(() => root.render(createElement(ThemeProvider, null, createElement(Consumer))));
    assert.equal(current.theme, initial);
    assert.equal(document.documentElement.dataset.theme, initial);
    if (name === "a blocked read") assert.deepEqual(blockedReadWrites, []);
    await act(() => current.toggleTheme());
    assert.equal(current.theme, toggled);
    assert.equal(document.documentElement.dataset.theme, toggled);
    if (browser === working) assert.equal(saved.get("theme"), toggled);
    if (name === "a blocked read") assert.deepEqual(blockedReadWrites, [["theme", "dark"]]);
  });
}
