import { Alert, App, Avatar, Badge, Button, Card, Dropdown, Inline, Input, InputNumber, Pagination, Popconfirm, Select, Table, Tag, Tooltip, type TableColumn } from "paper-ink";
import { IconChevronDown, IconPlus, IconRefresh } from "paper-ink/icons";
import DateRangePickerWrapper from "@/components/SearchTableForm/components/DateRangePickerWrapper";
import NumberRangeInput from "@/components/SearchTableForm/components/NumberRangeInput";
import SelectAsync from "@/components/SearchTableForm/components/SelectAsync";
import { useRef, useState } from "react";
import SearchTableForm, { type SearchField } from "@/components/SearchTableForm";
import { useElementBottomDistance } from "@/hooks/useElementBottomDistance";
import { useBasePageTable, useTableChecked } from "@/hooks/useTableHooks";
import {
  addStudentHttp,
  delStudentHttp,
  getStudentHttp,
  setStudentHttp,
  setStudentStatusHttp,
} from "@/mock/mock";
import {
  Student,
  StudentSearchParams,
  departmentOptions,
  departmentName,
  roleOptions,
  roleName,
  statusOptions,
} from "@/mock/userModel";
import UserFormModal, {
  UserFormModalEvent,
  UserFormModalRef,
} from "./components/UserFormModal";
import UserDetailDrawer from "./components/UserDetailDrawer";
import styles from "./index.module.less";

const MIN_WIDTH_FOR_FIXED_COLUMNS = 640;
const MIN_TABLE_SCROLL_Y = 105;
// Paper Ink 的滚动高度包含表头，额外预留分页和卡片内外间距。
const TABLE_SCROLL_OFFSET = 94;
const emptySearch: StudentSearchParams = {};
const loadDepartments = async (term: string) => departmentOptions.filter(option => option.label.includes(term.trim()));
const searchFields: SearchField<StudentSearchParams>[] = [
  { name: "name", label: "姓名", alwaysVisible: true, control: <Input allowClear placeholder="请输入姓名" /> },
  { name: "account", label: "账号", control: <Input allowClear placeholder="请输入账号" /> },
  { name: "status", label: "状态", control: <Select allowClear placeholder="全部状态" options={statusOptions} /> },
  { name: "department", label: "部门", control: <SelectAsync allowClear placeholder="全部部门" loadOptions={loadDepartments} /> },
  { name: "roles", label: "角色", control: <Select mode="multiple" allowClear options={roleOptions} placeholder="任一所选角色" /> },
  { name: "registered", label: "注册日期", wide: true, control: <DateRangePickerWrapper /> },
  { name: "ageRange", label: "年龄范围", wide: true, control: <NumberRangeInput placeholder={["最小年龄", "最大年龄"]} min={1} max={120} precision={0} />,
    validate: ({ ageRange }) => ageRange?.leftValue != null && ageRange?.rightValue != null && ageRange.leftValue > ageRange.rightValue
      ? "最小年龄不能大于最大年龄" : undefined },
  { name: "id", label: "用户 ID", control: <InputNumber min={1} precision={0} placeholder="请输入用户 ID" /> },
];
export default function UserCurd() {
  const { message, modal } = App.useApp();
  const toolbarRef = useRef<HTMLDivElement>(null);
  const { distance, rect } = useElementBottomDistance(toolbarRef);
  const pinColumns = (rect?.width ?? 0) >= MIN_WIDTH_FOR_FIXED_COLUMNS;
  const tableScrollY = Math.max(
    MIN_TABLE_SCROLL_Y,
    Math.floor(distance - TABLE_SCROLL_OFFSET),
  );
  const modalRef = useRef<UserFormModalRef>(null);
  const [detail, setDetail] = useState<Student>();
  const [busy, setBusy] = useState(false);
  const table = useBasePageTable<Student, StudentSearchParams>({
    defaultPageSize: 5,
    cachePageSizeKey: "user-curd-page-size",
    getTableData: async (query) => {
      const { data } = await getStudentHttp({
        ...query.searchParams,
        pageNum: query.pageNum,
        pageSize: query.pageSize,
      });
      return {
        data: data.list,
        total: data.total,
        pageNum: data.pageNum,
        pageSize: data.pageSize,
      };
    },
  });
  const { checkedIds, checkedCount, changeChecked } = useTableChecked({
    tableData: table.tableData,
    setTableData: table.setTableData,
    idName: "id",
  });
  const clearSelection = () => changeChecked(checkedIds, false);
  const onFormEvent = async (event: UserFormModalEvent) => {
    if (event.type !== "success") return;
    if (event.mode === "add") await addStudentHttp(event.values);
    else {
      if (event.values.id === undefined) throw new Error("缺少用户 ID");
      await setStudentHttp({ ...event.values, id: event.values.id });
    }
    message.success(event.mode === "add" ? "添加用户成功" : "更新成功");
    clearSelection();
    if (event.mode === "add") table.setSearchParams({});
    table.reloadTable();
  };
  const edit = (row: Student) =>
    modalRef.current?.open({
      mode: "edit",
      title: "编辑用户",
      okText: "保存",
      initialValues: row,
      onEvent: onFormEvent,
    });
  const run = async (action: () => Promise<unknown>, success: string) => {
    setBusy(true);
    try {
      await action();
      message.success(success);
      clearSelection();
      table.reloadTable();
    } catch (error) {
      message.error(error instanceof Error ? error.message : "操作失败");
    } finally {
      setBusy(false);
    }
  };
  const changeStatus = (ids: number[], status: Student["status"]) =>
    run(
      () => setStudentStatusHttp(ids, status),
      status === "enabled" ? "已启用" : "已停用",
    );
  const columns: TableColumn<Student>[] = [
    { title: "用户 ID", dataIndex: "id", width: 90, fixed: pinColumns ? "left" : undefined },
    {
      dataIndex: "name", title: "姓名",
      width: 150,
      fixed: pinColumns ? "left" : undefined,
      render: (_, row) => (
        <Inline gap={6} wrap={false} align="center">
          <Avatar size="small" src={row.avatar}>
            {row.name.slice(0, 1)}
          </Avatar>
          <Button type="link" size="small" onClick={() => setDetail(row)}>
            {row.name}
          </Button>
        </Inline>
      ),
    },
    { title: "账号", dataIndex: "account", width: 130 },
    {
      dataIndex: "department", title: "部门",
      width: 115,
      render: (_, row) => departmentName(row.department),
    },
    {
      dataIndex: "roles", title: "角色",
      width: 155,
      render: (_, row) =>
        row.roles.map((role) => (
          <Tag key={role} color={role === "admin" ? "purple" : "blue"}>
            {roleName(role)}
          </Tag>
        )),
    },
    {
      dataIndex: "status", title: "状态",
      width: 95,
      render: (_, row) => (
        <Badge
          status={row.status === "enabled" ? "success" : "default"}
          text={row.status === "enabled" ? "启用" : "停用"}
        />
      ),
    },
    { title: "年龄", dataIndex: "age", width: 75 },
    { title: "手机号", dataIndex: "phone", width: 140 },
    {
      title: "邮箱",
      dataIndex: "email",
      width: 195,
      ellipsis: true,
      render: (value) => <Tooltip title={value}>{value}</Tooltip>,
    },
    { title: "注册日期", dataIndex: "createdAt", width: 120 },
    {
      title: "描述",
      dataIndex: "des",
      width: 180,
      ellipsis: true,
      render: (value) => <Tooltip title={value}>{value || "—"}</Tooltip>,
    },
    {
      key: "actions", title: "操作",
      width: 160,
      align: "center",
      fixed: pinColumns ? "right" : undefined,
      render: (_, row) => (
        <Inline gap={0} wrap={false}>
          <Button
            type="link"
            size="small"
            disabled={busy}
            onClick={() => edit(row)}
          >
            编辑
          </Button>
          <Dropdown trigger={["click"]}
            menu={{
              items: [
                { key: "detail", label: "查看详情" },
                {
                  key: "status",
                  label: row.status === "enabled" ? "停用用户" : "启用用户",
                  disabled: busy,
                },
              ],
              onClick: ({ key }) => {
                if (key === "detail") setDetail(row);
                else
                  modal.confirm({
                    title: `${row.status === "enabled" ? "停用" : "启用"}${row.name}？`,
                    onOk: () =>
                      changeStatus(
                        [row.id],
                        row.status === "enabled" ? "disabled" : "enabled",
                      ),
                  });
              },
            }}
          >
            <Button type="link" size="small" icon={<IconChevronDown size={12} aria-hidden />} iconPlacement="end">
              更多
            </Button>
          </Dropdown>
          <Popconfirm
            title="确认删除该用户？"
            description={`用户：${row.name}`}
            onConfirm={() => run(() => delStudentHttp(row.id), "删除成功")}
            okButtonProps={{ "aria-label": "确认删除用户" }}
            okText="删除"
            cancelText="取消"
          >
            <Button type="link" danger size="small" disabled={busy}>
              删除
            </Button>
          </Popconfirm>
        </Inline>
      ),
    },
  ];
  return (
    <div className={styles.page}>
      <div className={styles.searchCard}>
        <Card size="small" styles={{ body: { padding: 12 } }}>
          <SearchTableForm
            emptyValues={emptySearch}
            fields={searchFields}
            value={table.searchParams}
            onSearch={(values) => {
              clearSelection();
              table.setSearchParams(values);
            }}
            fieldSettingCacheKey="user-curd-search-fields"
          />
        </Card>
      </div>
      <Card size="small" styles={{ body: { padding: 12 } }}>
        <div ref={toolbarRef} className={styles.optionsHeader}>
          <Inline gap={8} align="center">
            <Button
              type="primary"
              icon={<IconPlus size={16} aria-hidden />}
              onClick={() =>
                modalRef.current?.open({
                  mode: "add",
                  title: "添加用户",
                  okText: "添加",
                  onEvent: onFormEvent,
                })
              }
            >
              添加用户
            </Button>
            <Button
              disabled={!checkedCount || busy || table.loading}
              onClick={() => changeStatus(checkedIds.map(Number), "enabled")}
            >
              批量启用
            </Button>
            <Popconfirm
              title={`停用所选 ${checkedCount} 位用户？`}
              disabled={!checkedCount || busy || table.loading}
              onConfirm={() => changeStatus(checkedIds.map(Number), "disabled")}
            >
              <Button disabled={!checkedCount || busy || table.loading}>
                批量停用
              </Button>
            </Popconfirm>
            <span className={styles.selection}>
              已选 {checkedCount} 项 · 仅当前页
            </span>
          </Inline>
          <Button
            icon={<IconRefresh size={16} aria-hidden />}
            disabled={busy}
            onClick={() => {
              clearSelection();
              table.reloadTable();
            }}
          >
            刷新
          </Button>
        </div>
        {table.error ? (
          <Alert
            type="error"
            title="用户列表加载失败"
            action={<Button onClick={table.reloadTable}>重试</Button>}
          />
        ) : (
          <><Table<Student>
            rowKey="id"
            columns={columns}
            data={table.tableData}
            loading={table.loading || busy}
            size="small"
            scroll={{ x: "max(100%, 1760px)", y: tableScrollY }}
            selection={{
              checkedIds,
              setCheckedIds: next => {
                changeChecked(checkedIds.filter(id => !next.includes(id)), false);
                changeChecked(next.filter(id => !checkedIds.includes(id)), true);
              },
            }}
            locale={{ selectAll: "选择本页全部用户", selectRow: row => `选择${row.name}` }}
          />
          <Pagination className={styles.pagination} current={table.pageNum} pageSize={table.pageSize}
            total={table.total} pageSizeOptions={[5, 10, 20, 50]} showSizeChanger align="end"
            showTotal={total => `共 ${total} 条`} onChange={(page, size) => {
              clearSelection();
              if (size !== table.pageSize) table.setPageSize(size);
              else table.setPageNum(page);
            }} />
          </>
        )}
      </Card>
      <UserFormModal ref={modalRef} />
      <UserDetailDrawer user={detail} onClose={() => setDetail(undefined)} />
    </div>
  );
}
