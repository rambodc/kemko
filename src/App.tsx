import { lazy, Suspense, useEffect } from "react";
import { Outlet, Route, Routes, useLocation } from "react-router-dom";
import PublicSite from "./public/PublicSite";
import { AuthProvider } from "./auth/AuthContext";
import RequireMiniApp from "./auth/RequireMiniApp";
import LoadingScreen from "./auth/LoadingScreen";
import { MINI_APPS, SCREENS } from "./auth/miniApps";
import { isPrivatePage } from "./auth/privatePaths";
import { ThemeProvider } from "./auth/Theme";
import { setAnalyticsEnabled } from "./public/analytics";
import "./auth/portal.css";

// Workspace screens load on demand, so public pages do not download them.
const SignIn = lazy(() => import("./auth/SignIn"));
const Dashboard = lazy(() => import("./auth/Dashboard"));

function PortalFrame() { return <ThemeProvider><Outlet /></ThemeProvider>; }

function RouteMetadata() {
  const { pathname } = useLocation();
  useEffect(() => {
    const privatePage = isPrivatePage(pathname);
    if (privatePage) setAnalyticsEnabled(false);
    let robots = document.head.querySelector<HTMLMetaElement>('meta[name="robots"]');
    if (!privatePage) return;
    if (!robots) { robots = document.createElement("meta"); robots.name = "robots"; document.head.append(robots); }
    robots.content = "noindex, nofollow";
    document.title = "Workspace | Kemko";
  }, [pathname]);
  return null;
}

/** Every mini app route comes from the registry (functions/miniApps.js + src/auth/miniApps.tsx), guarded by its roles. */
export default function App() {
  return <AuthProvider><RouteMetadata /><Routes>
    <Route element={<PortalFrame />}>
      <Route path="/signin" element={<Suspense fallback={<LoadingScreen />}><SignIn /></Suspense>} />
      <Route element={<RequireMiniApp />}><Route path="/dashboard" element={<Suspense fallback={<LoadingScreen />}><Dashboard /></Suspense>} /></Route>
      {MINI_APPS.map(({ id, route }) => {
        const Screen = SCREENS[id];
        return <Route key={id} element={<RequireMiniApp app={id} />}>
          <Route path={`${route}/*`} element={<Suspense fallback={<LoadingScreen />}><Screen /></Suspense>} />
        </Route>;
      })}
    </Route>
    <Route path="*" element={<PublicSite />} />
  </Routes></AuthProvider>;
}
