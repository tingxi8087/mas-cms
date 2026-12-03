import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import styles from "./index.module.less";

interface MarkdownViewerProps {
  content: string;
  /** 按文档所在环境解析链接地址，默认保留 Markdown 中的原始地址。 */
  resolveLink?: (href: string) => string;
  /** 返回 true 表示调用方已处理文档跳转，阻止浏览器默认导航。 */
  onLinkClick?: (href: string) => boolean;
}

export default function MarkdownViewer({ content, onLinkClick, resolveLink }: MarkdownViewerProps) {
  return <article className={styles.markdown}>
    <ReactMarkdown remarkPlugins={[remarkGfm]} skipHtml components={{
      a: ({ href, children, title }) => {
        const url = href && resolveLink ? resolveLink(href) : href;
        return <a href={url} title={title}
        target={url && /^(https?:)?\/\//i.test(url) ? "_blank" : undefined}
        rel={url && /^(https?:)?\/\//i.test(url) ? "noopener noreferrer" : undefined}
        onClick={event => { if (href && onLinkClick?.(href)) event.preventDefault(); }}>{children}</a>;
      },
      table: ({ children }) => <div className={styles.tableScroll}><table>{children}</table></div>,
    }}>{content}</ReactMarkdown>
  </article>;
}
