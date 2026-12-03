import { forwardRef, useState } from "react";
import { Select, type SelectProps, type SelectOption, type SelectRef } from "paper-ink";
import { useResource } from "@/hooks/useResource";

/** 通过调用方提供的异步函数检索选项。 */
const SelectAsync = forwardRef<SelectRef, SelectProps & { loadOptions: (term: string) => Promise<SelectOption[]> }>(
  function SelectAsync({ loadOptions, ...props }, ref) {
    const [term, setTerm] = useState("");
    const { data, loading, error } = useResource(() => loadOptions(term), [loadOptions, term], { delay: 150 });
    return <Select ref={ref} {...props} showSearch filterOption={false} onSearch={setTerm}
      options={data ?? []} loading={loading} notFoundContent={error ? "选项加载失败" : undefined} />;
  }
);

export default SelectAsync;
