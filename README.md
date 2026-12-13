# mas-cms

用 React、TypeScript 和 Paper Ink 构建管理后台。模板把查询表单、分页表格、编辑弹窗和权限控制放进可运行的页面，适合从用户管理示例起步开发自己的业务。

[使用引导和在线演示](https://tingxi8087.github.io/mas-cms/) · [Paper Ink 组件文档](https://tingxi8087.github.io/paper-ink/)

![mas-cms 后台图表页面](public/demo-preview.png)

## 快速开始

准备 Node.js 22.12 或更高的 22.x 版本，以及 cnpm。从仓库根目录启动开发服务。

```sh
git clone https://github.com/tingxi8087/mas-cms.git
cd mas-cms
cnpm install
npm run start
```

打开 [本地后台](http://localhost:8780/)，首次进入会看到登录页。输入任意非空用户名和密码即可进入后台首页，侧栏保留全部功能示例。端口以终端输出为准。

登录使用本地 Mock。当前标签页只保存用户名，刷新后仍可继续使用；点击右上角「退出登录」可清除会话。业务记录使用内存 Mock，刷新后恢复初始数据；查询字段设置和分页容量保存在本机。接入真实业务时，请替换 Mock 登录并在服务端校验权限。

## 新增一个页面

在 `src/views/Inventory/index.tsx` 创建库存页。组件使用 Paper Ink，项目入口已引入公共样式。

```tsx
import { Card } from "paper-ink";

export default function Inventory() {
  return <Card title="库存管理">暂无库存记录</Card>;
}
```

打开 [路由配置](src/router/index.tsx)，在文件顶部导入页面。

```tsx
import Inventory from "@/views/Inventory";
```

将下面的记录加入后台菜单配置数组，与用户管理或图表记录放在同一层。路由的 `label` 会成为菜单名称，`path` 决定访问地址。

```tsx
{ path: "/inventory", label: "库存管理", element: <Inventory /> },
```

在本地打开 `/#/inventory`，或从侧栏点击「库存管理」。页面会复用后台布局。接下来可照着 [用户管理页](src/views/UserCurd/index.tsx) 把静态卡片换成可操作的列表。

1. 用 `useBasePageTable` 创建表格状态。业务读取函数 `getTableData` 接收 `pageNum`、`pageSize` 和 `searchParams`，返回 `{ data, total }`。在查询 Card 放 `SearchTableForm`，将 `value` 绑定到 `table.searchParams`，提交时调用 `table.setSearchParams(values)`。
2. 在第二个 Card 放操作栏、Paper Ink 表格与分页，分别绑定 `table.tableData`、`table.pageNum` 和 `table.pageSize`。使用 `useTableChecked` 从行数据的 `_checked` 派生选中项。
3. 把编辑表单放到页面自己的 `components` 目录。由页面调用 `ref.current?.open(config)`，在保存成功事件里调用 `table.reloadTable()`。查看 [表单弹窗示例](src/views/UserCurd/components/UserFormModal/index.tsx)。

## 常用功能

| 侧栏示例 | 功能 | 开发参考 |
| --- | --- | --- |
| 用户管理 | 查询、翻页、编辑和批量操作 | [查询表单](src/components/SearchTableForm/index.tsx) · [表格 hooks](src/hooks/useTableHooks.ts) |
| 图表展示 | 趋势与数据分布 | [图表说明](docs/charts.md) |
| 状态管理 | 多组件状态同步 | [e-boxes 示例](src/views/EBoxUse/index.tsx) |
| 权限控制 | 按钮的可见与禁用状态 | [权限 hook](src/hooks/useAccess.ts) |
| 富文本编辑器 | 编辑公告并查看 HTML 输出 | [Tiptap 编辑器](src/components/EditorPro/index.tsx) |

接入后端时，从 [HTTP 客户端](src/http/index.ts) 和 [请求封装](src/http/request.ts) 开始。新页面的目录、组件归属及更多示例见[复用指南](docs/reuse-guide.md)。

## 验证与部署

```sh
npm run typecheck
npm run lint
npm test
npx playwright install chromium
npm run test:e2e
npm run build
```

生产文件输出到 `dist/`。浏览器测试使用独立端口，由 Playwright 启动和关闭服务。

## GitHub Pages

[使用引导](https://tingxi8087.github.io/mas-cms/) 由 [pages-guide 分支](https://github.com/tingxi8087/mas-cms/tree/pages-guide) 维护。在该分支编辑 `guide.md` 更新章节，编辑 `src/views/Guide/` 调整引导页。首页的「进入演示」会打开 [main 的 Mock 后台](https://tingxi8087.github.io/mas-cms/demo/)，自动以演示管理员身份进入后台首页。

Pages 仅手动发布。推送到 `main` 或 `pages-guide` 都不会触发构建。首次配置时，确保同一仓库中已有这两个分支，并在 **Settings → Pages → Build and deployment** 选择 **GitHub Actions**。

需要上线时，在 GitHub 的 **Actions → Deploy docs and demo to GitHub Pages** 中点击 **Run workflow**，选择 `main` 并确认运行。[部署工作流](.github/workflows/pages.yml) 会读取两个分支的最新代码，运行测试、构建并验证「进入演示」入口，随后将引导页和后台分别发布到 `/mas-cms/` 和 `/mas-cms/demo/`。

只有演示构建设置 `VITE_PAGES_DEMO=true`。本地 `npm run start` 和常规 `npm run build` 默认要求 Mock 登录。
