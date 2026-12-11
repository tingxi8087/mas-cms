import type { Location } from "react-router-dom";
import { accessStore } from "@/store/sys";
import { hideSideNav, hideTopNav } from "./routerUtils";

export const pagesDemo = import.meta.env.VITE_PAGES_DEMO === "true";
const sessionKey = pagesDemo ? "mas-cms.pages-demo-user" : "mas-cms.mock-user";

export function currentUser() {
  return sessionStorage.getItem(sessionKey);
}

export function signIn(username: string) {
  sessionStorage.setItem(sessionKey, username);
  accessStore.list = ["admin"];
}

export function signOut() {
  sessionStorage.removeItem(sessionKey);
  accessStore.list = [];
}

/** 独立布局页面共用同一组导航显隐规则。 */
export function beforePageChange(location: Location) {
  const standalone = ["/noLayout"];
  hideSideNav(standalone, location);
  hideTopNav(standalone, location);
}
