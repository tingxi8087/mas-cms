import { useRef } from "react";
import { Button, Card, Inline, Tag } from "paper-ink";
import { IconArrowUpRight, IconChartBar, IconDatabase, IconFileText, IconShield, IconUsers } from "paper-ink/icons";
import { Link } from "react-router-dom";
import conventions from "../../../AGENTS.md?raw";
import reuseGuide from "../../../docs/reuse-guide.md?raw";
import usersGuide from "../../../docs/user-management.md?raw";
import chartsGuide from "../../../docs/charts.md?raw";
import DocumentModal, { type DocumentModalRef } from "./components/DocumentModal";
import styles from "./index.module.less";

const examples = [
  { name: "用户管理", path: "/curd/users", Icon: IconUsers, text: "查询、分页、资料编辑与批量操作" },
  { name: "图表展示", path: "/charts", Icon: IconChartBar, text: "访问趋势、部门分布与角色构成" },
  { name: "富文本编辑器", path: "/editor", Icon: IconFileText, text: "编辑内容，查看 HTML 回显" },
  { name: "状态管理", path: "/eBoxUse", Icon: IconDatabase, text: "多组件同步与批量更新" },
  { name: "权限控制", path: "/accessPage", Icon: IconShield, text: "路由访问和按钮级权限" },
];

const documents: Record<string, string> = {
  "AGENTS.md": conventions,
  "docs/reuse-guide.md": reuseGuide,
  "docs/user-management.md": usersGuide,
  "docs/charts.md": chartsGuide,
};

const documentLinks = [
  ["开发约定", "AGENTS.md"],
  ["复用指南", "docs/reuse-guide.md"],
  ["用户管理说明", "docs/user-management.md"],
  ["图表使用说明", "docs/charts.md"],
];

export default function Index() {
  const modal = useRef<DocumentModalRef>(null);
  return <div className={styles.page}>
    <Card className={styles.intro}>
      <h1>后台演示</h1>
      <p>打开示例体验常用后台操作。用户资料在浏览器内存中保存，刷新后恢复；表格页容量和查询字段偏好保存在本机。</p>
      <Inline wrap>{["React", "TypeScript", "Paper Ink", "e-boxes"].map(name => <Tag key={name}>{name}</Tag>)}</Inline>
    </Card>

    <section aria-label="功能示例" className={styles.examples}>
      {examples.map(({ name, text, path, Icon }) =>
        <Link to={path} key={path} className={styles.entry}>
          <Icon size={22} stroke={1.5} aria-hidden />
          <h2>{name}</h2><p>{text}</p>
          <IconArrowUpRight size={17} className={styles.arrow} aria-hidden />
        </Link>)}
    </section>

    <Card title="项目文档" size="small">
      <Inline wrap>
        {documentLinks.map(([title, path]) => <Button key={path} onClick={() => modal.current?.open({
          document: { title, text: documents[path], path }, documents,
        })}>{title}</Button>)}
      </Inline>
    </Card>
    <DocumentModal ref={modal} />
  </div>;
}
