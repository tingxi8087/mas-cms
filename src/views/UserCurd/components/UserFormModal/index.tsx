import { forwardRef, useImperativeHandle, useRef, useState } from "react";
import { App, Avatar, Button, CheckboxGroup, DatePicker, Divider, Form, Inline, Input, InputNumber, Modal, RadioGroup, Select, Switch, TextArea, Upload, useForm } from "paper-ink";
import { IconUpload } from "paper-ink/icons";
import dayjs, { type Dayjs } from "dayjs";
import { departmentOptions, hobbyOptions, roleOptions, statusOptions, type UserInput } from "@/mock/userModel";
import styles from "./index.module.less";

export type UserFormModalMode = "add" | "edit";
type UserFormValues = UserInput & { id?: number };
type FormValues = Omit<UserInput, "birthday"> & { birthday: Dayjs | null };
/** 成功时提供用户资料，取消和关闭时只报告结束原因。 */
export type UserFormModalEvent =
  | { type: "success"; mode: UserFormModalMode; values: UserFormValues }
  | { type: "cancel" | "closed"; mode: UserFormModalMode };
/** 每次打开时重新设置模式、初始资料及保存回调。 */
export interface UserFormModalConfig {
  mode: UserFormModalMode; title?: string; okText?: string; cancelText?: string;
  initialValues?: Partial<UserFormValues>;
  onEvent?: (event: UserFormModalEvent) => void | Promise<void>;
}
/** 用户资料表单的调用入口。 */
export interface UserFormModalRef {
  /** 打开新增或编辑弹窗，通过 onEvent 通知调用页面。 */
  open(config: UserFormModalConfig): void;
}
const defaults: FormValues = { name: "", account: "", age: 25, gender: "private", phone: "", email: "", department: "",
  roles: ["viewer"], status: "enabled", notifications: true, hobbies: [], des: "", birthday: null };
const genders = [{ label: "男", value: "male" }, { label: "女", value: "female" }, { label: "保密", value: "private" }];

const UserFormModal = forwardRef<UserFormModalRef>(function UserFormModal(_, ref) {
  const { message } = App.useApp();
  const form = useForm({ defaultValues: defaults });
  const [config, setConfig] = useState<Omit<UserFormModalConfig, "onEvent">>();
  const [onEventFn, setOnEventFn] = useState<UserFormModalConfig["onEvent"]>();
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const generation = useRef(0);
  useImperativeHandle(ref, () => ({ open({ onEvent, ...next }) {
    generation.current++;
    setSaving(false);
    setUploading(false);
    form.reset({ ...defaults, ...next.initialValues, birthday: next.initialValues?.birthday ? dayjs(next.initialValues.birthday) : null });
    setOnEventFn(() => onEvent ?? (() => {}));
    setConfig(next);
  } }), [form]);

  async function close(type: "cancel" | "closed") {
    if (!config || saving) return;
    const session = ++generation.current;
    await onEventFn?.({ type, mode: config.mode });
    if (session === generation.current) setConfig(undefined);
  }
  async function save(values: FormValues) {
    if (!config || uploading || saving) return;
    const session = generation.current;
    setSaving(true);
    try {
      await onEventFn?.({ type: "success", mode: config.mode,
        values: { ...values, id: config.initialValues?.id, birthday: values.birthday?.format("YYYY-MM-DD") } });
      if (generation.current === session) setConfig(undefined);
    } catch (error) { message.error(error instanceof Error ? error.message : "保存失败，请重试"); }
    finally { if (generation.current === session) setSaving(false); }
  }

  function preview(file?: File) {
    if (!file) return;
    const session = generation.current;
    setUploading(true);
    const reader = new FileReader();
    reader.onload = () => {
      if (generation.current !== session) return;
      form.setValue("avatar", String(reader.result));
      setUploading(false);
    };
    reader.onerror = () => {
      if (generation.current !== session) return;
      message.error("图片读取失败");
      setUploading(false);
    };
    reader.readAsDataURL(file);
  }
  return <Modal title={config?.title || "用户资料"} open={!!config} width="min(760px, 95vw)" maskClosable={false}
    closable={!saving} keyboard={!saving} onCancel={() => close("closed")} destroyOnHidden
    footer={<Inline justify="flex-end" gap={8}><Button disabled={saving} onClick={() => close("cancel")}>{config?.cancelText || "取消"}</Button>
      <Button type="primary" form="user-editor" htmlType="submit" loading={saving} disabled={uploading}>{config?.okText || "保存"}</Button></Inline>}>
    <Form form={form} id="user-editor" className={styles.modalForm} disabled={saving} onSubmit={save}>
      <Divider titlePlacement="start" size="small">基础资料</Divider>
      <div className={styles.grid}>
        <Form.Field name="name" label="姓名" required="请输入姓名"><Input maxLength={30} placeholder="请输入姓名" /></Form.Field>
        <Form.Field name="account" label="账号" required="请输入账号" validate={value => /^[a-zA-Z][a-zA-Z0-9_]{2,19}$/.test(value) ? undefined : "3–20 位，以字母开头，可含数字和下划线"}>
          <Input maxLength={20} placeholder="例如 zhangsan" /></Form.Field>
        <Form.Field name="age" label="年龄" required="请输入年龄"><InputNumber min={1} max={120} precision={0} /></Form.Field>
        <Form.Field name="gender" label="性别"><RadioGroup options={genders} /></Form.Field>
        <Form.Field name="phone" label="手机号" required="请输入手机号" validate={value => /^1[3-9]\d{9}$/.test(value) ? undefined : "请输入有效的 11 位手机号"}>
          <Input maxLength={11} placeholder="请输入手机号" /></Form.Field>
        <Form.Field name="email" label="邮箱" required="请输入邮箱" validate={value => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) ? undefined : "请输入有效邮箱"}>
          <Input maxLength={100} placeholder="name@example.com" /></Form.Field>
        <Form.Field name="birthday" label="生日"><DatePicker disabledDate={date => date.isAfter(dayjs(), "day")} /></Form.Field>
        <Form.Field form={form} name="avatar" label="头像" help="本地预览，支持 JPG / PNG，最大 2 MB">
          {({ control }) => <Inline gap={8} align="center">
            <Avatar src={control.value} size={36} alt="用户头像预览" />
            <Upload accept="image/png,image/jpeg" fileList={[]} showUploadList={false} maxCount={1} disabled={uploading || saving}
              validate={file => file.size > 2 * 1024 * 1024 ? "请选择 2 MB 以内的图片" : undefined}
              onReject={items => message.error(items[0]?.message ?? "请选择 JPG 或 PNG 图片")}
              onChange={({ files }) => preview(files[0]?.originFileObj)}>
              <Button icon={<IconUpload size={15} />} loading={uploading}>选择图片</Button>
            </Upload>
            {control.value && <Button type="link" disabled={uploading || saving} onClick={() => control.setValue(undefined)}>移除</Button>}
          </Inline>}
        </Form.Field>
      </div>
      <Divider titlePlacement="start" size="small">组织与状态</Divider>
      <div className={styles.grid}>
        <Form.Field name="department" label="部门" required="请选择部门">
          <Select options={departmentOptions} showSearch optionFilterProp="label" placeholder="请选择部门" />
        </Form.Field>
        <Form.Field name="roles" label="角色" required="至少选择一个角色"><Select mode="multiple" options={roleOptions} placeholder="请选择角色" /></Form.Field>
        <Form.Field name="status" label="账号状态"><RadioGroup options={statusOptions} /></Form.Field>
        <Form.Field name="notifications" label="消息通知"><Switch checkedChildren="开" unCheckedChildren="关" /></Form.Field>
      </div>
      <Divider titlePlacement="start" size="small">个人偏好</Divider>
      <Form.Field name="hobbies" label="兴趣爱好"><CheckboxGroup options={hobbyOptions} /></Form.Field>
      <Form.Field name="des" label="描述"><TextArea rows={2} showCount maxLength={200} placeholder="补充用户信息" /></Form.Field>
    </Form>
  </Modal>;
});

export default UserFormModal;
