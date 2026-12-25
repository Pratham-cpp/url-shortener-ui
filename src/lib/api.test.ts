import { beforeEach, describe, expect, it, vi } from "vitest";

type Reply = { status: number; body?: unknown; headers?: Record<string, string> };

/** Answers fetch calls from a queue per path and remembers what was sent. */
function fakeServer(replies: Record<string, Reply[]>) {
  const calls: { path: string; auth: string | null }[] = [];
  vi.stubGlobal("fetch", async (url: string, init: RequestInit) => {
    const path = new URL(url).pathname.replace("/api/v1", "");
    calls.push({ path, auth: new Headers(init.headers).get("Authorization") });
    const reply = replies[path]?.shift();
    if (!reply) throw new TypeError("network down");
    return new Response(reply.body === undefined ? null : JSON.stringify(reply.body), reply);
  });
  return calls;
}

const token = (accessToken: string): Reply => ({ status: 200, body: { accessToken } });

describe("api", () => {
  let client: typeof import("./api");

  beforeEach(async () => {
    vi.resetModules(); // a fresh module has no token in memory
    client = await import("./api");
  });

  it("renews an expired token once and repeats the request", async () => {
    const calls = fakeServer({ "/auth/login": [token("old")], "/links": [{ status: 401 }, { status: 200, body: "ok" }], "/auth/refresh": [token("new")] });
    await client.authenticate("login", "a@example.com", "password");
    expect(await client.api("/links")).toBe("ok");
    expect(calls.map((c) => c.path)).toEqual(["/auth/login", "/links", "/auth/refresh", "/links"]);
    expect(calls.at(-1)?.auth).toBe("Bearer new");
  });

  it("shares one refresh between simultaneous requests", async () => {
    const calls = fakeServer({ "/a": [{ status: 401 }, { status: 200, body: 1 }], "/b": [{ status: 401 }, { status: 200, body: 2 }], "/auth/refresh": [token("new")] });
    expect(await Promise.all([client.api("/a"), client.api("/b")])).toEqual([1, 2]);
    expect(calls.filter((c) => c.path === "/auth/refresh")).toHaveLength(1);
  });

  it("reports the end of the session when the refresh token no longer works", async () => {
    fakeServer({ "/links": [{ status: 401 }], "/auth/refresh": [{ status: 401 }, { status: 401 }] });
    const ended = vi.fn();
    client.setSessionEndedHandler(ended);
    await expect(client.api("/links")).rejects.toMatchObject({ status: 401 });
    expect(ended).toHaveBeenCalledOnce();
  });

  it("does not log out when the server is merely unreachable", async () => {
    fakeServer({ "/links": [{ status: 401 }] });
    const ended = vi.fn();
    client.setSessionEndedHandler(ended);
    await expect(client.api("/links")).rejects.toMatchObject({ code: "unreachable" });
    expect(ended).not.toHaveBeenCalled();
  });

  it("turns problem responses into errors", async () => {
    fakeServer({
      "/links": [{ status: 409, body: { code: "alias_taken", detail: "This alias is already taken" } }],
      "/slow": [{ status: 429, body: { code: "rate_limited" }, headers: { "Retry-After": "7" } }],
    });
    await expect(client.api("/links")).rejects.toMatchObject({ code: "alias_taken", message: "This alias is already taken" });
    await expect(client.api("/slow")).rejects.toThrow("7 seconds");
  });
});
