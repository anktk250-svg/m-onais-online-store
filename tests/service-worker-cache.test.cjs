const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const test = require("node:test");
const assert = require("node:assert/strict");

const source = fs.readFileSync(path.join(__dirname, "..", "sw.js"), "utf8");

async function requestImage({ url, cached = false, failNetwork = false }) {
  let fetchCount = 0;
  let cachePutCount = 0;
  const stored = new Map();
  if (cached) stored.set(url, { source: "cache" });

  const cache = {
    match: async request => stored.get(typeof request === "string"
      ? new URL(request, "https://m-onais.test").href
      : request.url),
    put: async (request, response) => {
      cachePutCount += 1;
      stored.set(request.url, response);
    },
    addAll: async () => {}
  };

  const context = {
    URL,
    Response,
    self: {
      location: { origin: "https://m-onais.test" },
      addEventListener(name, handler) { this.handlers[name] = handler; },
      handlers: {},
      skipWaiting: async () => {},
      clients: { claim: async () => {} }
    },
    caches: {
      open: async () => cache,
      match: request => cache.match(request),
      keys: async () => ["m-onais-pwa-v86"],
      delete: async () => true
    },
    fetch: async () => {
      fetchCount += 1;
      if (failNetwork) throw new Error("offline");
      return { ok: true, network: true, clone() { return this; } };
    }
  };

  vm.runInNewContext(source, context);
  let responsePromise;
  const event = {
    request: { url, method: "GET", mode: "no-cors", destination: "image" },
    respondWith(promise) { responsePromise = Promise.resolve(promise); },
    waitUntil(promise) { this.wait = Promise.resolve(promise); }
  };
  context.self.handlers.fetch(event);
  const response = await responsePromise;
  if (event.wait) await event.wait;
  return { response, fetchCount, cachePutCount };
}

test("cached same-origin images are served without another network request", async () => {
  const result = await requestImage({
    url: "https://m-onais.test/images/product.webp",
    cached: true
  });
  assert.equal(result.fetchCount, 0);
  assert.equal(result.response.source, "cache");
});

test("image cache misses fetch once and save successful responses", async () => {
  const result = await requestImage({
    url: "https://m-onais.test/images/product.webp"
  });
  assert.equal(result.fetchCount, 1);
  assert.equal(result.cachePutCount, 1);
  assert.equal(result.response.network, true);
});

test("protected main M.Onais banner keeps its fresh-network path", async () => {
  const result = await requestImage({
    url: "https://m-onais.test/wide_vibrant_commercial_banner_on_a_blue_dynamic_b(1)-1.png",
    cached: true
  });
  assert.equal(result.fetchCount, 1);
  assert.equal(result.cachePutCount, 1);
  assert.equal(result.response.network, true);
});

test("uncached image failure returns an error response while offline", async () => {
  const result = await requestImage({
    url: "https://m-onais.test/images/product.webp",
    failNetwork: true
  });
  assert.equal(result.fetchCount, 1);
  assert.equal(result.response.type, "error");
});
