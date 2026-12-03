import { IconBook2 } from "paper-ink/icons";
import { Link } from "react-router-dom";
import { layoutConfig } from "../../layoutConfig";
import PersonMenu from "../PersonMenu";
import styles from "./index.module.less";

export default function Nav() {
  return (
    <header className={styles.nav} style={{ height: layoutConfig.navHeight }}>
      <Link to="/demo" className={styles.brand}>
        <span className={styles.brandMark} aria-hidden>M</span>
        {layoutConfig.NAV_NAME}
      </Link>
      <div className={styles.actions}>
        <Link to="/"><IconBook2 size={16} />使用文档</Link>
        <PersonMenu />
      </div>
    </header>
  );
}
