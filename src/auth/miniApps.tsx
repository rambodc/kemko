// Browser side of the mini-app registry. The list itself (id, name, description, route, icon, accent, who can open it) lives in
// functions/miniApps.js, because the Cloud Functions enforce the same access. This file only adds what cannot live in a
// server file: the icon component and the lazy-loaded screen for each app. The compiler rejects a registry entry that is
// missing here. See docs/mini-apps.md.
import { lazy, type ComponentType, type LazyExoticComponent } from "react";
import { CircleUserRound, Inbox, UsersRound, type LucideIcon } from "lucide-react";
import { ASSIGNABLE_MINI_APP_IDS, DEFAULT_USER_TYPE, MINI_APPS as REGISTRY, STAFF, SUPER_ADMIN, USER_TYPES, miniAppsFor } from "../../functions/miniApps.js";

export type MiniApp = (typeof REGISTRY)[number];
export type MiniAppId = MiniApp["id"];
export type UserType = (typeof USER_TYPES)[number];
export const MINI_APPS: readonly MiniApp[] = REGISTRY;
export { ASSIGNABLE_MINI_APP_IDS, DEFAULT_USER_TYPE, STAFF, SUPER_ADMIN, USER_TYPES, miniAppsFor };

/** One component per icon name used in the registry. */
export const ICONS: Record<MiniApp["icon"], LucideIcon> = { CircleUserRound, Inbox, UsersRound };

/** The screen for each mini app, loaded only when it is opened. It is mounted at `<route>/*`, so it can have its own sub-routes. */
export const SCREENS: Record<MiniAppId, LazyExoticComponent<ComponentType>> = {
  profile: lazy(() => import("../profile/ProfileApp")),
  contact: lazy(() => import("../contact/ContactApp")),
  users: lazy(() => import("../users/UsersApp")),
};

export const USER_TYPE_LABELS: Record<UserType, string> = { super_admin: "Super admin", staff: "Staff" };
export const USER_TYPE_HINTS: Record<UserType, string> = {
  super_admin: "Every mini app, including ones added later. Creates users and changes access.",
  staff: "Profile, plus only the mini apps you share below.",
};
export const miniAppById = (id: MiniAppId): MiniApp => MINI_APPS.find((app) => app.id === id)!;
