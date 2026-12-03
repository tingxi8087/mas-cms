import { Navigate } from "react-router-dom";
import Access from "@/components/Access";
import { accessStore } from "@/store/sys";

export type AccessCode = string | string[] | undefined | null;

/** 普通回调使用快照；React 组件使用 useAccess 响应权限更新。 */
export function hasAccess(code: AccessCode) {
  if (!code) return true;
  const permissions = accessStore.get().list;
  return (Array.isArray(code) ? code : [code]).some(item => permissions.includes(item));
}

export function wrapRoutesWithAuth(routes: MasRouter): MasRouter {
  return routes.map(route => ({
    ...route,
    element: route.element && route.access
      ? <Access code={route.access} fallback={<Navigate replace to="/403" />}>{route.element}</Access>
      : route.element,
    children: route.children && wrapRoutesWithAuth(route.children),
  }));
}
