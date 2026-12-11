import { useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { IconArrowRight, IconArrowUpRight, IconBrandGithub, IconBook2 } from "paper-ink/icons";
import MarkdownViewer from "../../components/MarkdownViewer";
import readme from "../../../guide.md?raw";
import styles from "./index.module.less";

const repository = "https://github.com/tingxi8087/mas-cms";
const published = "https://tingxi8087.github.io/mas-cms/";
const sectionIds: Record<string, string> = {
  "快速开始": "quick-start",
  "新增一个页面": "new-page",
  "常用功能": "examples",
  "验证与部署": "deploy",
};

const chapters = readme.split(/^## /m).slice(1).map(chapter => {
  const newline = chapter.indexOf("\n");
  const title = chapter.slice(0, newline).trim();
  return { title, id: sectionIds[title] ?? title, body: chapter.slice(newline).trim() };
});

// GitHub 以仓库为相对路径起点，部署后的教程以当前站点为演示链接起点。
function resolveLink(href: string) {
  if (href.startsWith(published)) return href.slice(published.length) || "#/";
  if (/^(\.github|docs|src)\//.test(href)) return repository + "/blob/main/" + href;
  return href;
}

export default function Guide() {
  const { hash } = useLocation();

  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView();
    else window.scrollTo(0, 0);
  }, [hash]);

  return <div className={styles.page}>
    <header className={styles.header}>
      <Link className={styles.wordmark} to="/" aria-label="mas-cms 文档首页">
        <img src={import.meta.env.BASE_URL + "favicon.svg"} width="29" height="29" alt="" />
        mas-cms
      </Link>
      <nav className={styles.topLinks} aria-label="站点导航">
        <Link to="/#quick-start"><IconBook2 size={17} aria-hidden /> 使用文档</Link>
        <a href={repository}><IconBrandGithub size={17} aria-hidden /> GitHub</a>
      </nav>
    </header>
    <main className={styles.main}>
      <section className={styles.hero} aria-labelledby="guide-title">
        <div className={styles.intro}>
          <h1 id="guide-title"><span>mas-cms</span>后台开发模板</h1>
          <p>使用 React、TypeScript 和 Paper Ink，从一个可运行的列表页开始，构建自己的管理后台。</p>
          <div className={styles.actions}>
            <a className={styles.primary} href="./demo/">进入演示 <IconArrowUpRight size={18} aria-hidden /></a>
            <Link className={styles.secondary} to="/#quick-start">快速开始 <IconArrowRight size={17} aria-hidden /></Link>
          </div>
        </div>
        <figure className={styles.preview}>
          <a href="./demo/#/charts" aria-label="打开图表演示">
            <img width="1440" height="900" src={import.meta.env.BASE_URL + "demo-preview.png"} alt="演示后台的访问趋势、部门分布与用户状态图表" />
          </a>
          <figcaption><span>图表展示</span><a href="./demo/#/charts">打开示例 <IconArrowUpRight size={14} aria-hidden /></a></figcaption>
        </figure>
      </section>
      <div className={styles.reading}>
        <nav className={styles.contents} aria-label="使用文档目录">
          <h2>使用文档</h2>
          {chapters.map(({ id, title }) => <Link key={id} to={"/#" + id} aria-current={hash === "#" + id ? "location" : undefined}>{title}</Link>)}
        </nav>
        <div className={styles.chapters}>
          {chapters.map(({ id, title, body }) => <section key={id} id={id} aria-labelledby={id + "-title"}>
            <h2 id={id + "-title"}>{title}</h2>
            <MarkdownViewer content={body} resolveLink={resolveLink} />
          </section>)}
        </div>
      </div>
    </main>
    <footer className={styles.footer}><Link className={styles.wordmark} to="/">mas-cms</Link><a href={repository}>GitHub 仓库 <IconArrowUpRight size={15} aria-hidden /></a></footer>
  </div>;
}
