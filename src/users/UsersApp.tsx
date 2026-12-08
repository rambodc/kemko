import { useCallback, useEffect, useRef, useState } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { listUsers, messageOf, type UserRecord } from "../core/api";
import { useAuth } from "../auth/AuthContext";
import { SUPER_ADMIN } from "../auth/miniApps";
import UserList from "./UserList";
import UserFormPage from "./UserForm";
import Toasts, { type Toast, type ToastTone } from "./Toasts";
import "./users.css";

/** Users: the list at `/users`, the form at `/users/new` and `/users/:uid/edit`. The list is loaded once and shared.
 * Staff who were given this app see the list read-only; the form routes are for super admins (the server checks again). */
export default function UsersApp() {
  const canManage = useAuth().type === SUPER_ADMIN;
  const [users, setUsers] = useState<UserRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [toasts, setToasts] = useState<Toast[]>([]);
  const nextId = useRef(1);

  const dismiss = useCallback((id: number) => setToasts((items) => items.filter((item) => item.id !== id)), []);
  const toast = useCallback((tone: ToastTone, text: string) => {
    const id = nextId.current++;
    setToasts((items) => [...items.slice(-2), { id, tone, text }]);
    window.setTimeout(() => dismiss(id), tone === "error" ? 8000 : 4500);
  }, [dismiss]);
  const reload = useCallback(async () => {
    setLoading(true);
    try { setUsers((await listUsers()).users); setError(""); } catch (cause) { setError(messageOf(cause, "Users could not be loaded.")); } finally { setLoading(false); }
  }, []);
  useEffect(() => {
    let active = true;
    listUsers().then((result) => { if (active) { setUsers(result.users); setLoading(false); } }, (cause: unknown) => { if (active) { setError(messageOf(cause, "Users could not be loaded.")); setLoading(false); } });
    return () => { active = false; };
  }, []);

  const shared = { users, loading, error, reload, toast };
  return <>
    <Routes>
      <Route index element={<UserList {...shared} canManage={canManage} />} />
      {canManage && <Route path="new" element={<UserFormPage {...shared} />} />}
      {canManage && <Route path=":uid/edit" element={<UserFormPage {...shared} />} />}
      <Route path="*" element={<Navigate to="/users" replace />} />
    </Routes>
    <Toasts items={toasts} dismiss={dismiss} />
  </>;
}
