# 现有能力复用指南

先读对应实现及其调用页面，再决定是否需要扩展。项目中有现成实现时，不另写一份。

| 场景 | 入口 | 参考 |
| --- | --- | --- |
| 列表整体布局、CRUD | `src/views/UserCurd/index.tsx` | 查询 Card + 操作栏／表格／分页 Card |
| 查询表单、展开收起、字段设置 | `src/components/SearchTableForm/index.tsx` | `src/components/SearchTableForm/readme.md`、UserCurd |
| 表格分页与刷新 | `src/hooks/useTableHooks.ts` 的 `useBasePageTable` | UserCurd |
| 行选中状态 | 同文件的 `useTableChecked` | 下方行数据示例、`tests/hooks.test.ts` |
| 行增删、复制、按 ID 更新 | 同文件其余行操作 hooks | 先检查参数及当前数据结构 |
| 高度适配 | `src/hooks/useElementBottomDistance.ts` | UserCurd 的 `TABLE_SCROLL_OFFSET` |
| DOM 变化监听 | `src/hooks/useDomChange.ts` | 上面的测量 hook；页面通常无需直接调用 |
| state 与 ref 同步 | `src/hooks/useRefState.ts` | 通过返回的 setter 更新，ref 用于读取最新值 |
| 通用异步请求状态 | `src/hooks/useResource.ts` | 表格 hook 的组合方式 |
| 权限 | `src/hooks/useAccess.ts`、`src/components/Access/index.tsx` | `src/views/AccessPage`、`src/router` |
| 全局状态 | `src/store/sys.ts` | `src/views/EBoxUse` |
| 文档弹窗 | `src/views/index/components/DocumentModal` | 无业务 props，通过 `ref.open(config)` 传入文档、目录和事件回调 |
| CRUD 弹窗 | `src/views/UserCurd/components/UserFormModal` | 通过 ref 的 `open(config)` 打开 |
| HTTP | `src/http/index.ts`、`src/http/request.ts` | 沿用现有客户端和拦截器 |
| Markdown 文档 | `src/components/MarkdownViewer` | GFM 渲染与局部样式；介绍页通过 resolveLink 解析仓库相对链接；首页 DocumentModal 通过 ref.open({ document, documents, onEvent }) 打开，内部处理文档跳转与关闭 |
| ECharts 图表 | `src/components/EChart` | [图表说明](charts.md)、`src/views/ChartExamples` |
| 富文本 | `src/components/EditorPro` | Tiptap 3，以 HTML value / onChange 读写；运行示例在 /editor |
| 面包屑 | `src/components/PublicBreadcrumb` | 沿用布局提供的入口 |
| 本地缓存与工具 | `src/hooks/useTableHooks.ts`、`src/utils/index.ts` | 先检查数据格式和已有调用 |

## 基础 UI 选择

已有封装负责项目一致性，Paper Ink 负责基础交互。以下是选择入口，不要求为每个组件再写一层公共包装。

| 需求 | 优先选择 | 说明 |
| --- | --- | --- |
| 列表查询 | `SearchTableForm` | 复用展开、字段配置和缓存，不另建查询面板框架 |
| 数据列表 | Paper Ink `Table` + 表格 hooks | 使用现有分页、loading、selection 等接口 |
| 编辑表单 | `Form`、`Form.Field` 与现有输入组件 | 校验、错误展示等先用 Form 能力 |
| 输入和选择 | `Input`、`InputNumber`、`Select`、`DatePicker`、`Checkbox`、`Switch` | 保留组件自带的键盘操作、禁用和校验行为 |
| 弹窗与侧栏详情 | `Modal`、`Drawer` | 自定义弹窗遵循下方 ref.open 约定；Drawer 沿用现有实现 |
| 确认与反馈 | `Popconfirm`、`Modal`、`message`、`notification`、`Alert` | 按信息用途选择，不自建提示系统 |
| 加载、空结果、结果页 | `Spin`、`Skeleton`、`Empty`、`Result` | 组合现有组件表达页面状态 |
| 信息分组与详情 | `Card`、`Tabs`、`Descriptions`、`Tag`、`Typography` | 保持现有紧凑风格 |
| 布局与间距 | `Inline`、`Stack`、`SimpleGrid` 或局部 CSS | 按需要使用，不为简单布局额外封装 |

使用前确认当前安装的 Paper Ink 版本支持相应 API；不要凭其他版本经验照搬属性。项目图标沿用 `paper-ink/icons`，全局状态沿用 e-boxes，不为了套用通用模板更换依赖。

## 弹窗使用方式

新增或重构自定义弹窗统一采用 [react-modal-creator](../.agent/skills/react-modal-creator/SKILL.md) 的 `forwardRef` + `useImperativeHandle` 模式。组件不接收业务 props，`open(config): void` 传入配置，内部维护显示状态与交互数据。回调存为 `onEventFn`，通过 `onEvent` 持续通知中间交互和关闭事件，不返回等待关闭结果的 Promise。

首页的实际调用方式如下，文档内容与目录由调用方提供：

```tsx
const documentModalRef = useRef<DocumentModalRef>(null);

// 点击时打开；每次 open 都替换本次配置与回调。
documentModalRef.current?.open({
  document: { title: "开发约定", path: "AGENTS.md", text: conventions },
  documents,
  onEvent: (event) => {
    if (event.type === "link") {
      // event.href 是点击的链接，弹窗内部负责本地文档切换。
    }
    if (event.type === "closed") {
      // 关闭通知；页面无需维护弹窗的显示状态。
    }
  },
});

// 页面 JSX 中挂载一次。
<DocumentModal ref={documentModalRef} />
```

参考 [DocumentModal](../src/views/index/components/DocumentModal/index.tsx) 的配置、事件和 Ref 类型；表单提交场景参考 [UserFormModal](../src/views/UserCurd/components/UserFormModal/index.tsx)。验收时覆盖打开、内部交互、关闭后重新打开，以及回调和数据是否随新配置重置。

## 新组件的放置与说明

```text
src/views/UserManage/
├── index.tsx
├── index.module.less
└── components/
    └── UserFormModal/
        ├── index.tsx
        └── index.module.less
```

上面是页面私有组件的结构示意，当前项目可参考实际的 `UserCurd`。只有去除页面业务假设后仍能被其他页面复用的部分，才提升到 `src/components`。

新增或调整公共组件时，在邻近 README 或本指南补充：用途、适用范围、关键 props／回调、状态由谁维护、最小调用示例及已知限制。简单组件无需单独建立长文档；复杂配置组件可像 `SearchTableForm` 一样保留独立说明。

这些约定按 react-loose-conventions 的“现有项目优先”原则整理：采用组件归属、目录式组件、请求分层和按需提取原则，保留本项目的 e-boxes、图标库、cnpm 和现有布局。

用户管理完整交互与组件示例见 [用户管理说明](user-management.md)。

## 表格使用方式

`useBasePageTable` 维护页码、页容量、查询条件和请求状态。`getTableData` 接收这些参数，返回 `{ data, total }`，可返回服务校正后的 `pageNum`、`pageSize` 及 `meta`。修改查询条件或页容量会回到第一页；重复设置相同页容量不会重置页码。

需要 URL 作为查询来源时，传入 `query` 和 `onQueryChange` 使用受控模式，不再另外维护一份页面查询 state。普通 CRUD 直接沿用 UserCurd 的非受控方式。

```tsx
const table = useBasePageTable<Row, SearchParams>({
  defaultPageSize: 5,
  cachePageSizeKey: "example-page-size",
  getTableData: async ({ pageNum, pageSize, searchParams }) => {
    const result = await fetchRows({ pageNum, pageSize, ...searchParams });
    return { data: result.list, total: result.total };
  },
});
const { checkedIds, changeChecked } = useTableChecked({
  tableData: table.tableData,
  setTableData: table.setTableData,
  idName: "id",
});
// Table 的 selection.checkedIds 使用 checkedIds。
// 单选：changeChecked([record.id], checked)。
// 全选：changeChecked(changedRows.map(row => row.id), checked)。
// 清空：changeChecked(checkedIds, false)。
```

`_checked` 是行上的 UI 状态，提交业务接口时显式选择业务字段。重新加载整页数据后，选中状态由新行数据决定，不默认保留跨页选择。

## 通用请求与测量

`useResource(fetcher, deps, options)` 返回 `data`、`error`、`loading`、`reload` 等。依赖变化时重新请求，清理时阻止旧请求覆盖结果；这不等于取消底层网络请求。`options.delay` 控制延迟，`options.subscribe` 可注入返回清理函数的外部订阅。依赖中的对象应稳定，避免每次渲染重复请求。

`useElementBottomDistance(ref)` 已组合 DOM 监听和测量。优先将 ref 放在查询区或操作栏底部，用 `distance - TABLE_SCROLL_OFFSET` 计算表体高度并设置最小值。占位常量应对应页面实际固定区域，不复制另一套监听器。

## 检查命令

```sh
npm run typecheck
npm run lint
npm test
npm run test:e2e
npm run build
```

单元测试覆盖通用 hooks、用户数据与文档渲染。浏览器回归覆盖文档与演示导航、用户 CRUD、图表、e-boxes、权限与编辑器。Playwright 默认在 8781 端口启动和回收服务；并行自测可通过 `MAS_CMS_TEST_PORT` 指定独立端口。
