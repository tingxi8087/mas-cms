## 快速开始

准备 Node.js 22.12 或更高的 22.x 版本，以及 cnpm。从仓库根目录启动开发服务。

```sh
git clone https://github.com/tingxi8087/mas-cms.git
cd mas-cms
cnpm install
npm run start
```

打开 [本地后台](http://localhost:8780/)，输入任意非空用户名和密码后进入首页。如果 8780 端口已被使用，以终端输出的地址为准。在线演示使用浏览器内存中的 Mock 数据，刷新页面会恢复初始记录；查询字段设置和分页容量保存在当前浏览器。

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

| 功能 | 在线体验 | 实现入口 |
| --- | --- | --- |
| 用户管理 | [查询、翻页、编辑和批量操作](https://tingxi8087.github.io/mas-cms/demo/#/curd/users) | [查询表单](src/components/SearchTableForm/index.tsx) · [表格 hooks](src/hooks/useTableHooks.ts) |
| 图表 | [查看趋势与数据分布](https://tingxi8087.github.io/mas-cms/demo/#/charts) | [图表说明](docs/charts.md) |
| 状态管理 | [体验多组件状态同步](https://tingxi8087.github.io/mas-cms/demo/#/eBoxUse) | [e-boxes 示例](src/views/EBoxUse/index.tsx) |
| 权限控制 | [查看按钮的可见与禁用状态](https://tingxi8087.github.io/mas-cms/demo/#/accessPage) | [权限 hook](src/hooks/useAccess.ts) |
| 富文本 | [编辑公告并查看 HTML 输出](https://tingxi8087.github.io/mas-cms/demo/#/editor) | [Tiptap 编辑器](src/components/EditorPro/index.tsx) |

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

生产文件输出到 `dist/`。Pages 的引导页来自 `pages-guide`，演示后台随 `main` 部署。
