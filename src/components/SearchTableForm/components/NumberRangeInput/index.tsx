import { forwardRef } from "react";
import { InputNumber, type InputNumberProps, type InputNumberRef } from "paper-ink";
import styles from "./index.module.less";

export interface NumberRangeValue { leftValue?: number; rightValue?: number }
interface RangeProps extends Omit<InputNumberProps, "value" | "onChange" | "placeholder"> {
  value?: NumberRangeValue;
  onChange?: (next?: NumberRangeValue) => void;
  placeholder?: [string, string];
}
const NumberRangeInput = forwardRef<InputNumberRef, RangeProps>(function NumberRangeInput(
  { value, onChange, placeholder = ["最小值", "最大值"], id, ...props }, ref) {
  function update(key: keyof NumberRangeValue, next: string | number | null) {
    const range = { ...value, [key]: next == null ? undefined : Number(next) };
    onChange?.(range.leftValue == null && range.rightValue == null ? undefined : range);
  }
  return <div className={styles.range}>
    <InputNumber style={{ width: "100%" }} {...props} id={id} ref={ref} value={value?.leftValue ?? null} controls={false}
      placeholder={placeholder[0]} onChange={next => update("leftValue", next)} />
    <span aria-hidden="true">–</span>
    <InputNumber style={{ width: "100%" }} {...props} value={value?.rightValue ?? null} controls={false} aria-label={placeholder[1]} aria-labelledby={undefined}
      placeholder={placeholder[1]} onChange={next => update("rightValue", next)} />
  </div>;
});

export default NumberRangeInput;
