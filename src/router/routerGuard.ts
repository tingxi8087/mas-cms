import type { Location } from "react-router-dom";
import { accessStore } from "@/store/sys";
import { hideSideNav, hideTopNav } from "./routerUtils";

/** 演示后台在浏览器内授予管理员权限。 */
export function initializeDemoAccess() {
  accessStore.list = ["admin"];
}

/** 独立布局页面共用同一组导航显隐规则。 */
export function beforePageChange(location: Location) {
  const standalone = ["/noLayout", "/login"];
  hideSideNav(standalone, location);
  hideTopNav(standalone, location);
}
