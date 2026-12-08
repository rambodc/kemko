import { useEffect } from "react";
import { Navigate, Outlet, Route, Routes, useLocation } from "react-router-dom";
import PublicSite from "./public/PublicSite";
import { AuthProvider } from "./auth/AuthContext";
import SignIn from "./auth/SignIn";
import RequireMiniApp from "./auth/RequireMiniApp";
import ProfileApp from "./profile/ProfileApp";
import { isPrivatePage } from "./auth/privatePaths";
import { ThemeProvider } from "./auth/Theme";
import "./auth/portal.css";

function PortalFrame() { return <ThemeProvider><Outlet /></ThemeProvider>; }

function RouteMetadata() {
  const { pathname } = useLocation();
  useEffect(() => {
    const privatePage = isPrivatePage(pathname);
    let robots = document.head.querySelector<HTMLMetaElement>('meta[name="robots"]');
    if (!privatePage) return;
    if (!robots) { robots = document.createElement("meta"); robots.name = "robots"; document.head.append(robots); }
    robots.content = "noindex, nofollow";
    document.title = "Account | Kemko";
  }, [pathname]);
  return null;
}

export default function App() {
  return <AuthProvider><RouteMetadata /><Routes>
    <Route element={<PortalFrame />}>
    <Route path="/signin" element={<SignIn />} />
    <Route element={<RequireMiniApp />}><Route path="/dashboard" element={<Navigate to="/profile" replace />} /></Route>
    <Route element={<RequireMiniApp app="profile" />}><Route path="/profile" element={<ProfileApp />} /></Route>
    </Route>
    <Route path="*" element={<PublicSite />} />
  </Routes></AuthProvider>;
}
