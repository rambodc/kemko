import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { ASSIGNABLE_MINI_APP_IDS, ICONS, MINI_APPS, SCREENS, USER_TYPES, miniAppsFor } from "./miniApps";
import { isPrivatePage, PRIVATE_ROOTS } from "./privatePaths";
import { safeNext } from "./next";

const read = (path: string) => readFileSync(path, "utf8");

describe("mini-app registry", () => {
  it("matches the server registry and roles", async () => {
    const server = await import(/* @vite-ignore */ "../../functions/miniApps.js");
    expect([...MINI_APPS]).toEqual([...server.MINI_APPS]);
    expect([...USER_TYPES]).toEqual(["super_admin", "staff"]);
    expect([...ASSIGNABLE_MINI_APP_IDS]).toEqual(["contact", "users"]);
  });
  it("has an icon and a lazy screen for each app", () => {
    for (const app of MINI_APPS) { expect(ICONS[app.icon]).toBeTruthy(); expect(SCREENS[app.id]).toBeTruthy(); }
    expect(MINI_APPS.map((app) => app.id)).toEqual(["profile", "contact", "users"]);
    expect(miniAppsFor("staff", [])).toEqual(["profile"]);
    expect(miniAppsFor("staff", ["users"])).toEqual(["profile", "users"]);
    expect(miniAppsFor("super_admin", [])).toEqual(["profile", "contact", "users"]);
  });
  it("routes every app from the registry behind its guard and marks it noindex", () => {
    const app = read("src/App.tsx");
    expect(app).toContain("MINI_APPS.map(");
    expect(app).toContain("<RequireMiniApp app={id} />");
    const hosting = JSON.parse(read("firebase.json")).hosting.headers as { source: string; headers: { key: string; value: string }[] }[];
    const noindex = (source: string) => hosting.some((entry) => entry.source === source && entry.headers.some((header) => header.key === "X-Robots-Tag" && header.value.includes("noindex")));
    for (const { route } of MINI_APPS) { expect(noindex(route), route).toBe(true); expect(noindex(`${route}/**`), `${route}/**`).toBe(true); }
    // Public pages are prerendered files; private pages need a rewrite to the workspace shell (no catch-all, so unknown URLs get a real 404).
    const rewrites = JSON.parse(read("firebase.json")).hosting.rewrites as { source: string; destination: string }[];
    const shell = (source: string) => rewrites.some((entry) => entry.source === source && entry.destination === "/spa.html");
    for (const root of PRIVATE_ROOTS) expect(shell(`/${root}`), `/${root}`).toBe(true);
    for (const { route } of MINI_APPS) expect(shell(`${route}/**`), `${route}/**`).toBe(true);
    expect(rewrites.some((entry) => entry.source === "**")).toBe(false);
    expect(PRIVATE_ROOTS).toEqual(["signin", "dashboard", "profile", "contact-inbox", "users"]);
    expect(isPrivatePage("/users/new")).toBe(true);
    expect(isPrivatePage("/contact-us")).toBe(false);
    expect(safeNext("/contact-inbox/abc")).toBe("/contact-inbox/abc");
    expect(safeNext("/portal")).toBe("/dashboard");
  });
  it("sends the KEMKO logo on private pages to the public home page", () => {
    expect(read("src/auth/Shell.tsx")).toContain('<Link to="/" className="portal-brand"');
  });
});
