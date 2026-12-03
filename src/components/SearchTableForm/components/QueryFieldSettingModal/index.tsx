import { forwardRef, useImperativeHandle, useState } from "react";
import { Button, Checkbox, Inline, Input, Modal } from "paper-ink";
import { IconGripVertical } from "paper-ink/icons";
import { closestCenter, DndContext, KeyboardSensor, PointerSensor, useSensor, useSensors } from "@dnd-kit/core";
import { restrictToVerticalAxis } from "@dnd-kit/modifiers";
import { arrayMove, SortableContext, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import styles from "./index.module.less";

export interface QueryFieldItem { name: string; label: string; alwaysVisible?: boolean }

/** 保存才应用草稿，关闭放弃本次编辑。 */
type QueryFieldSettingModalEvent = { type: "save"; order: string[] } | { type: "closed" };
/** 字段目录、当前展示顺序及本次打开的回调。 */
interface QueryFieldSettingModalConfig {
  fields: QueryFieldItem[];
  order: string[];
  onEvent?: (event: QueryFieldSettingModalEvent) => void | Promise<void>;
}
/** 查询字段设置弹窗入口。 */
export interface QueryFieldSettingModalRef {
  /** 用指定字段和显示顺序初始化草稿。 */
  open(config: QueryFieldSettingModalConfig): void;
}

function SortableField({ field }: { field: QueryFieldItem }) {
  const { attributes, listeners, setActivatorNodeRef, setNodeRef, transform, transition } = useSortable({ id: field.name });
  return <li ref={setNodeRef} style={{ transform: CSS.Translate.toString(transform), transition }}>
    <Button ref={setActivatorNodeRef} {...attributes} {...listeners} size="small" type="text" aria-label={`调整${field.label}顺序`} icon={<IconGripVertical size={16} />} />
    {field.label}
  </li>;
}

const QueryFieldSettingModal = forwardRef<QueryFieldSettingModalRef>(function QueryFieldSettingModal(_, ref) {
  const [open, setOpen] = useState(false);
  const [fields, setFields] = useState<QueryFieldItem[]>([]);
  const [order, setOrder] = useState<string[]>([]);
  const [filter, setFilter] = useState("");
  const [onEventFn, setOnEventFn] = useState<QueryFieldSettingModalConfig["onEvent"]>();
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }));
  useImperativeHandle(ref, () => ({
    open(config) {
      setFields(config.fields);
      setOrder(config.order);
      setFilter("");
      setOnEventFn(() => config.onEvent ?? (() => {}));
      setOpen(true);
    },
  }), []);
  async function finish(event: QueryFieldSettingModalEvent) {
    await onEventFn?.(event);
    setOpen(false);
  }
  return <Modal open={open} title="字段选择" width={560} onCancel={() => finish({ type: "closed" })}
    footer={<Inline justify="flex-end" gap={8}>
      <Button onClick={() => setOrder(fields.map(field => field.name))}>恢复默认</Button>
      <Button onClick={() => finish({ type: "closed" })}>取消</Button>
      <Button type="primary" onClick={() => finish({ type: "save", order })}>确定</Button>
    </Inline>}>
    <div className={styles.panels}>
      <section><h3>可选字段</h3>
        <Input aria-label="搜索字段" placeholder="搜索字段" value={filter} onChange={event => setFilter(event.target.value)} />
        <ul>{fields.filter(field => field.label.includes(filter)).map(field => <li key={field.name}>
          <Checkbox checked={order.includes(field.name)} disabled={field.alwaysVisible}
            onChange={event => setOrder(previous => event.target.checked ? [...previous, field.name] : previous.filter(name => name !== field.name))}>
            {field.label}
          </Checkbox>
        </li>)}</ul>
      </section>
      <section><h3>已选字段</h3>
        <DndContext collisionDetection={closestCenter} sensors={sensors} modifiers={[restrictToVerticalAxis]} onDragEnd={({ active, over }) => {
          if (over && active.id !== over.id) setOrder(current => arrayMove(current, current.indexOf(String(active.id)), current.indexOf(String(over.id))));
        }}>
          <SortableContext items={order} strategy={verticalListSortingStrategy}>
            <ol>{order.map(name => {
              const field = fields.find(item => item.name === name);
              return field && <SortableField key={name} field={field} />;
            })}</ol>
          </SortableContext>
        </DndContext>
      </section>
    </div>
  </Modal>;
});

export default QueryFieldSettingModal;
