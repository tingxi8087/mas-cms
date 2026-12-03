# 查询表单

`SearchTableForm` 在提交时向列表提供查询条件。输入留在表单中，`value` 表示已应用的条件，调用方可以用 `useBasePageTable` 的 `searchParams` 和 `setSearchParams` 对接。每个字段直接提供一个支持 Paper Ink Form 绑定的控件。

```tsx
import { Input } from "paper-ink";
import SearchTableForm, { type SearchField } from "@/components/SearchTableForm";

interface Query { name?: string }
const fields: SearchField<Query>[] = [
  { name: "name", label: "姓名", alwaysVisible: true, control: <Input placeholder="请输入姓名" /> },
];

// 在页面组件中取得 table 后渲染
<SearchTableForm
  fields={fields}
  emptyValues={{}}
  value={table.searchParams}
  onSearch={table.setSearchParams}
  fieldSettingCacheKey="contacts-fields"
/>
```

- 把固定字段配置放在模块作用域。`name` 对应查询对象的键，`label` 同时用于表单和字段选择弹窗，`wide` 可让范围控件占两列。
- `control` 支持 Input、InputNumber、Select 等。异步选项使用同目录的 SelectAsync，传入稳定的 `loadOptions(term)`。日期和数字范围分别参考 DateRangePickerWrapper 与 NumberRangeInput；自定义控件通过 value 和 onChange 接收与提交值。
- `validate(values)` 可读取完整查询对象，返回错误提示或 undefined。查询前会校验已启用的字段。重置使用 `emptyValues`，立即应用并回到列表第一页。
- 默认展示前三项，展开可编辑其他启用的字段。收起保留条件。通过字段设置可调整显隐及顺序，通过拖动或键盘空格与上下箭头排序，确认后立即应用。传入 `fieldSettingCacheKey` 可跨刷新保留设置；标记为 `alwaysVisible` 的字段始终展示在启用项中。
- 字段选择中隐藏已应用的条件后会更新查询。浏览器禁用本地存储时，本次页面内的设置仍然可用。

完整用例见 [用户管理](../../views/UserCurd/index.tsx)。
