import type { User } from "firebase/auth";
import type { AuthState } from "./AuthContext";
import { MINI_APPS } from "./miniApps";

/**
 * Local mockup only: open any page with ?mock=1 in the Vite dev server to see the
 * portal as a signed-in user without Firebase. Never active in a production build.
 */
export function previewActive() {
  if (!import.meta.env.DEV) return false;
  try { return new URLSearchParams(window.location.search).get("mock") === "1"; } catch { return false; }
}

const mockUser = {
  uid: "mock-rambod",
  email: "rambodr@uniquem.ca",
  displayName: "Rambod Rad",
  emailVerified: true,
  photoURL: null,
} as unknown as User;

export const mockAuthState: AuthState = {
  user: mockUser,
  loading: false,
  type: "super_admin",
  miniApps: MINI_APPS.map((app) => app.id),
  profile: { firstName: "Rambod", lastName: "Rad", email: "rambodr@uniquem.ca", photo: null },
  refreshAccess: async () => undefined,
  accessError: null,
  accessLoading: false,
  can: () => true,
  logout: async () => { window.location.assign("/"); },
};
