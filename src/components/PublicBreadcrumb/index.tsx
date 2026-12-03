import { Breadcrumb } from "paper-ink";
import { Link, useLocation } from "react-router-dom";
import { findMenuPath, getMenuRouter } from "@/.utils/routerRender";
import { RouterIndex } from "@/router";
import styles from "./index.module.less";

export default function PublicBreadcrumb() {
  const { pathname } = useLocation();
  const path = findMenuPath(getMenuRouter(RouterIndex, true), pathname);
  if (!path.length) return null;
  return <Breadcrumb className={styles.breadcrumb} items={path.map((item, index) => ({
    key: item.key,
    title: index === path.length - 1 ? item.label : <Link to={item.key}>{item.label}</Link>,
  }))} />;
}
