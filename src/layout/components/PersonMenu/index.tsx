import { Dropdown } from "paper-ink";
import { IconChevronDown, IconUser } from "paper-ink/icons";
import { useNavigate } from "react-router-dom";
import { currentUser, signOut } from "@/router/routerGuard";
import styles from "./index.module.less";

export default function PersonMenu() {
  const navigate = useNavigate();
  return <Dropdown placement="bottomRight" trigger={["click"]} autoFocus menu={{
    items: [{ key: "logout", label: "退出登录" }],
    onClick: () => { signOut(); navigate("/login", { replace: true }); },
  }}>
    <button type="button" className={styles.personMenu} aria-label="管理员账户">
      <IconUser size={16} /><span>{currentUser()}</span><IconChevronDown size={14} />
    </button>
  </Dropdown>;
}
