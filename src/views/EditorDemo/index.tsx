import { useState } from "react";
import { Button, Card } from "paper-ink";
import EditorPro from "@/components/EditorPro";
import styles from "./index.module.less";

const example = "<h2>本周更新</h2><p>在这里撰写公告，使用工具栏调整格式。</p>";

export default function EditorDemo() {
  const [html, setHtml] = useState(example);
  const [revision, setRevision] = useState(0);
  return <section className={styles.page}>
    <Card title="编辑公告" extra={<Button size="small" onClick={() => {
      setHtml(example);
      setRevision(value => value + 1);
    }}>重置示例</Button>}>
      <EditorPro key={revision} value={html} onChange={setHtml} />
    </Card>
    <Card title="HTML 输出"><pre className={styles.output}>{html}</pre></Card>
  </section>;
}
