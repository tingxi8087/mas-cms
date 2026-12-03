import { act } from "react";
import { createRoot } from "react-dom/client";
import { Input } from "paper-ink";
import { expect, it, vi } from "vitest";
import SearchTableForm from "@/components/SearchTableForm";

it("未配置缓存时，父组件重建字段数组仍保留显隐选择；新字段默认展示", async () => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  const mount = document.createElement("div");
  document.body.appendChild(mount);
  const root = createRoot(mount);
  const search = {};
  function render(names: string[]) {
    return act(() => root.render(<SearchTableForm<Record<string, string>>
      value={search} emptyValues={search} onSearch={() => {}}
      fields={names.map(name => ({ name, label: name, control: <Input placeholder={name} /> }))} />));
  }
  try {
    await render(["姓名", "状态"]);
    await act(() => mount.querySelector<HTMLButtonElement>('[aria-label="字段设置"]')!.click());
    const dialog = document.querySelector<HTMLElement>('[role="dialog"]')!;
    const status = Array.from(dialog.querySelectorAll<HTMLLabelElement>("label")).find(label => label.textContent === "状态")!;
    await act(() => status.querySelector("input")!.click());
    const ok = Array.from(dialog.querySelectorAll("button")).find(button => button.textContent === "确定")!;
    await act(() => ok.click());
    await render(["姓名", "状态", "角色"]);
    expect(mount.querySelector('[placeholder="姓名"]')).toBeTruthy();
    expect(mount.querySelector('[placeholder="状态"]')).toBeNull();
    expect(mount.querySelector('[placeholder="角色"]')).toBeTruthy();
  } finally {
    await act(() => root.unmount());
    mount.remove();
    vi.unstubAllGlobals();
  }
});
