const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const source = fs.readFileSync(path.join(__dirname, "../background.js"), "utf8");

// Runs background.js against a fake chrome API and node's mock timers.
function load(t, remove = async () => {}) {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  const removeTab = t.mock.fn(remove);
  let listener;
  const chrome = {
    runtime: { onMessage: { addListener: (fn) => (listener = fn) } },
    tabs: { remove: removeTab },
  };
  vm.runInNewContext(source, { chrome, setTimeout });
  return { send: (sender) => listener("close", sender), removeTab };
}

test("closes the sender's tab after one second, not before", (t) => {
  const { send, removeTab } = load(t);
  send({ tab: { id: 42 } });

  t.mock.timers.tick(999);
  assert.equal(removeTab.mock.callCount(), 0);

  t.mock.timers.tick(1);
  assert.equal(removeTab.mock.callCount(), 1);
  assert.equal(removeTab.mock.calls[0].arguments[0], 42);
});

test("ignores messages that did not come from a tab", (t) => {
  const { send, removeTab } = load(t);
  send({});
  t.mock.timers.tick(1000);
  assert.equal(removeTab.mock.callCount(), 0);
});

test("does not fail when the tab is already closed", async (t) => {
  const { send, removeTab } = load(t, async () => {
    throw new Error("No tab with id: 42.");
  });
  send({ tab: { id: 42 } });
  t.mock.timers.tick(1000);
  // An unhandled rejection here would fail the test.
  await new Promise((resolve) => setImmediate(resolve));
  assert.equal(removeTab.mock.callCount(), 1);
});
