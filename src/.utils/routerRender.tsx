import { RouteObject } from "react-router-dom";
import { hasAccess } from "./access";
import type { MenuLeafItem, MenuSubMenuItem } from "paper-ink/menu";

type RouteMenuItem = MenuLeafItem | (Omit<MenuSubMenuItem, "children"> & { children: RouteMenuItem[] });

export function getReactRouter(routes: MasRouter): RouteObject[] {
  return routes.map(({ path, children, element, errorElement }) => ({
    // 没有 element 的父项只参与菜单分组，其子路由仍可拥有独立绝对地址。
    path: children && !element ? undefined : path,
    element,
    errorElement,
    children: children && getReactRouter(children),
  }));
}
export const getMenuRouter: (
  masRouter: MasRouter,
  showHideMenu?: boolean
) => RouteMenuItem[] = (masRouter, showHideMenu = false) => {
  return masRouter
    .filter(
      (route) =>
        (showHideMenu || !route.hideMenu) &&
        hasAccess(route.access)
    )
    .map((route) => {
      const { children, path, icon, label, disabled } = route;
      const newChildren = children && getMenuRouter(children, showHideMenu);
      const pathArr = path.split("/");
      return {
        key: path,
        icon,
        label: label || pathArr[pathArr.length - 1],
        children: newChildren,
        disabled,
      };
    });
};
/** 根据菜单树找出当前页面的完整祖先链，兼容分组与 URL 不同层级。 */
export function findMenuPath(items: RouteMenuItem[], pathname: string): RouteMenuItem[] {
  for (const item of items) {
    if (!item) continue;
    if (item.key === pathname) return [item];
    const children = item.children && findMenuPath(item.children, pathname);
    if (children?.length) return [item, ...children];
  }
  return [];
}
