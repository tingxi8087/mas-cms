import { useEffect, useState } from "react";
import { EditorContent, useEditor, useEditorState } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { Button, Input } from "paper-ink";
import {
  IconArrowBackUp, IconArrowForwardUp, IconBold, IconH2, IconItalic,
  IconLink, IconList, IconListNumbers,
} from "paper-ink/icons";
import styles from "./index.module.less";

interface EditorProProps {
  value: string;
  onChange: (html: string) => void;
}

export default function EditorPro({ value, onChange }: EditorProProps) {
  const [link, setLink] = useState<string | null>(null);
  const [linkError, setLinkError] = useState(false);
  const editor = useEditor({
    extensions: [StarterKit.configure({ link: { openOnClick: false } })],
    content: value,
    editorProps: { attributes: { role: "textbox", "aria-label": "正文", "aria-multiline": "true" } },
    onUpdate: ({ editor: current }) => onChange(current.getHTML()),
  });
  const format = useEditorState({
    editor,
    selector: ({ editor: current }) => current && ({
      bold: current.isActive("bold"), italic: current.isActive("italic"),
      heading: current.isActive("heading", { level: 2 }), link: current.isActive("link"),
      bullet: current.isActive("bulletList"), ordered: current.isActive("orderedList"),
      undo: current.can().undo(), redo: current.can().redo(),
    }),
  });

  useEffect(() => {
    if (editor && editor.getHTML() !== value) {
      editor.commands.setContent(value, { emitUpdate: false });
      setLink(null);
    }
  }, [editor, value]);

  if (!editor || !format) return null;
  function applyLink() {
    if (!editor) return;
    if (link === null) return;
    const href = link.trim();
    if (href && !/^(https?:\/\/|mailto:)\S+$/i.test(href)) { setLinkError(true); return; }
    const chain = editor.chain().focus().extendMarkRange("link");
    if (!href) chain.unsetLink().run();
    else if (editor.state.selection.empty && !editor.isActive("link")) {
      chain.insertContent({ type: "text", text: href, marks: [{ type: "link", attrs: { href } }] }).run();
    } else chain.setLink({ href }).run();
    setLink(null);
  }

  const commands = [
    { label: "二级标题", Icon: IconH2, active: format.heading, run: () => editor.chain().focus().toggleHeading({ level: 2 }).run() },
    { label: "加粗", Icon: IconBold, active: format.bold, run: () => editor.chain().focus().toggleBold().run() },
    { label: "斜体", Icon: IconItalic, active: format.italic, run: () => editor.chain().focus().toggleItalic().run() },
    { label: "无序列表", Icon: IconList, active: format.bullet, run: () => editor.chain().focus().toggleBulletList().run() },
    { label: "有序列表", Icon: IconListNumbers, active: format.ordered, run: () => editor.chain().focus().toggleOrderedList().run() },
    { label: "编辑链接", Icon: IconLink, active: format.link, run: () => {
      setLinkError(false);
      setLink(editor.getAttributes("link").href || "");
    } },
    { label: "撤销", Icon: IconArrowBackUp, disabled: !format.undo, run: () => editor.chain().focus().undo().run() },
    { label: "重做", Icon: IconArrowForwardUp, disabled: !format.redo, run: () => editor.chain().focus().redo().run() },
  ];
  return <div className={styles.editor}>
    <div className={styles.toolbar} role="group" aria-label="文本格式">
      {commands.map(({ label, Icon, active, disabled, run }) =>
        <Button key={label} size="small" type={active ? "primary" : "text"} aria-pressed={active}
          title={label} aria-label={label} disabled={disabled} onMouseDown={e => e.preventDefault()}
          onClick={run} icon={<Icon size={17} aria-hidden />} />)}
    </div>
    {link !== null && <div className={styles.link} role="group" aria-label="链接设置">
      <label>链接地址<Input autoFocus value={link} placeholder="https://"
        onPressEnter={e => { e.preventDefault(); applyLink(); }}
        onChange={e => { setLink(e.target.value); setLinkError(false); }} /></label>
      <Button size="small" onClick={applyLink}>应用</Button>
      <Button size="small" onClick={() => { setLink(null); editor.commands.focus(); }}>取消</Button>
      {linkError && <small role="alert">请输入 http、https 或 mailto 链接。</small>}
    </div>}
    <EditorContent editor={editor} className={styles.body} />
  </div>;
}
