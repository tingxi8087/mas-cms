import { forwardRef } from "react";
import dayjs from "dayjs";
import { DatePicker, type PickerRef, type RangePickerProps } from "paper-ink";

/** 保持查询参数为 ISO 日期字符串，日期控件内部使用 Day.js。 */
const DateRangePickerWrapper = forwardRef<PickerRef, Omit<RangePickerProps, "value" | "onChange"> & {
  value?: [string, string]; onChange?: (dates?: [string, string]) => void;
}>(function DateRangePickerWrapper({ value, onChange, ...props }, ref) {
  return <DatePicker.RangePicker ref={ref} {...props} value={value ? [dayjs(value[0]), dayjs(value[1])] : null}
    onChange={dates => onChange?.(dates?.[0] && dates[1] ? [dates[0].format("YYYY-MM-DD"), dates[1].format("YYYY-MM-DD")] : undefined)} />;
});

export default DateRangePickerWrapper;
