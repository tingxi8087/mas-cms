import { useEffect, useRef, useState, type ReactElement } from "react";
import { Button, Form, Inline, useForm, type FieldName } from "paper-ink";
import { IconChevronDown, IconChevronUp, IconSettings } from "paper-ink/icons";
import FieldSettings, { type QueryFieldItem, type QueryFieldSettingModalRef } from "./components/QueryFieldSettingModal";
import styles from "./index.module.less";

export interface SearchField<T extends object> extends QueryFieldItem {
  name: FieldName<T>;
  control: ReactElement;
  wide?: boolean;
  validate?: (values: T) => string | undefined;
}
interface SearchTableFormProps<T extends object> {
  fields: SearchField<T>[];
  value: T;
  emptyValues: T;
  onSearch: (values: T) => void;
  fieldSettingCacheKey?: string;
}

interface FieldSettingsSnapshot { fields: string[]; order: string[] }

function currentOrder(settings: FieldSettingsSnapshot, fields: QueryFieldItem[]) {
  const names = fields.map(field => field.name);
  const visible = settings.order.filter(name => names.includes(name));
  const added = fields.filter(field => field.alwaysVisible || !settings.fields.includes(field.name));
  return [...new Set([...visible, ...added.map(field => field.name)])];
}

function readSettings(key?: string): FieldSettingsSnapshot {
  if (key) {
    try {
      const cached = JSON.parse(localStorage.getItem(key) ?? "null");
      if (Array.isArray(cached?.fields) && Array.isArray(cached?.order)) return cached;
    } catch { /* 无可用缓存时展示默认字段。 */ }
  }
  return { fields: [], order: [] };
}

/** 查询条件在表单内编辑，查询或重置时提交给列表。 */
export default function SearchTableForm<T extends object>(props: SearchTableFormProps<T>) {
  return <SearchForm key={props.fieldSettingCacheKey} {...props} />;
}

function SearchForm<T extends object>({ fields, value, emptyValues, onSearch, fieldSettingCacheKey }: SearchTableFormProps<T>) {
  const form = useForm<T>({ defaultValues: value });
  const modal = useRef<QueryFieldSettingModalRef>(null);
  const [expanded, setExpanded] = useState(false);
  const [settings, setSettings] = useState(() => readSettings(fieldSettingCacheKey));
  const order = currentOrder(settings, fields);
  useEffect(() => { form.reset(value); }, [form, value]);
  const visibleFields = order.flatMap(name => fields.filter(field => field.name === name));

  function openSettings() {
    modal.current?.open({ fields, order, onEvent: event => {
      if (event.type !== "save") return;
      const nextSettings = { fields: fields.map(field => field.name), order: event.order };
      setSettings(nextSettings);
      if (fieldSettingCacheKey) {
        try {
          localStorage.setItem(fieldSettingCacheKey, JSON.stringify(nextSettings));
        } catch { /* 浏览器禁用缓存时仍应用当前设置。 */ }
      }
      const nextValues = { ...form.getValues() };
      const hadHiddenFilter = fields.some(field => !event.order.includes(field.name) && value[field.name] != null);
      for (const field of fields) if (!event.order.includes(field.name)) delete nextValues[field.name];
      form.reset(nextValues);
      if (hadHiddenFilter) {
        const applied = { ...value };
        for (const field of fields) if (!event.order.includes(field.name)) delete applied[field.name];
        onSearch(applied);
      }
    } });
  }

  return <>
    <Form form={form} aria-label="查询条件" className={styles.grid} onSubmit={onSearch}>
      {visibleFields.map((field, index) => <div key={field.name} className={field.wide ? styles.wide : undefined} hidden={!expanded && index >= 3}>
        <Form.Field form={form} name={field.name} label={field.label} className={styles.field}
          validate={(_, context) => field.validate?.(context.values)}>{field.control}</Form.Field>
      </div>)}
      <Inline className={styles.actions} gap={6} align="center">
        <Button size="small" htmlType="submit" type="primary">查询</Button>
        <Button size="small" onClick={() => { form.reset(emptyValues); onSearch({ ...emptyValues }); }}>重置</Button>
        {visibleFields.length > 3 && <Button size="small" type="text" aria-expanded={expanded} onClick={() => setExpanded(!expanded)}
          icon={expanded ? <IconChevronUp size={14} /> : <IconChevronDown size={14} />}>{expanded ? "收起" : "展开"}</Button>}
        <Button size="small" aria-label="字段设置" title="字段设置" type="text" onClick={openSettings} icon={<IconSettings size={16} />} />
      </Inline>
    </Form>
    <FieldSettings ref={modal} />
  </>;
}
