import { useEffect, useState } from "react";
import { Button, Menu, Tooltip } from "paper-ink";
import { IconLayoutSidebarLeftCollapse, IconLayoutSidebarLeftExpand } from "paper-ink/icons";
import { useLocation, useNavigate } from "react-router-dom";
import { findMenuPath, getMenuRouter } from "@/.utils/routerRender";
import { RouterIndex } from "@/router";
import { layoutConfig } from "../../layoutConfig";
import styles from "./index.module.less";

export default function Side() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { collapsed } = layoutConfig;
  const [openKeys, setOpenKeys] = useState<string[]>([]);
  const items = getMenuRouter(RouterIndex);

  useEffect(() => {
    const parents = findMenuPath(getMenuRouter(RouterIndex), pathname).slice(0, -1);
    setOpenKeys(keys => [...new Set([...keys, ...parents.map(item => item.key)])]);
  }, [pathname]);

  const collapseLabel = collapsed ? "展开菜单" : "收起菜单";
  return (
    <aside className={styles.side}>
      <Menu aria-label="后台导航" className={styles.sideMenu} items={items}
        onClick={({ key }) => navigate(key)} onOpenChange={setOpenKeys}
        selectedKeys={[pathname]} openKeys={openKeys} inlineCollapsed={collapsed} />
      <div className={styles.sideFooter}>
        <Tooltip title={collapseLabel}>
          <Button type="text" aria-label={collapseLabel} aria-expanded={!collapsed}
            icon={collapsed ? <IconLayoutSidebarLeftExpand size={18} /> : <IconLayoutSidebarLeftCollapse size={18} />}
            onClick={() => { layoutConfig.collapsed = !collapsed; }} />
        </Tooltip>
      </div>
    </aside>
  );
}
