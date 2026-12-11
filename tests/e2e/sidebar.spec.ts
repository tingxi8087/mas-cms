import { expect, test } from "@playwright/test";

import { login } from "./login";

test.beforeEach(async ({ page }) => { await login(page); });

test("收起菜单后图标居中，仍可访问子页面", async ({ page }) => {
  await page.goto("/#/home");
  await page.getByRole("button", { name: "收起菜单" }).click();
  const menu = page.getByRole("navigation", { name: "后台导航" });
  const selected = menu.getByRole("button", { name: "首页", exact: true });
  await expect(selected).toHaveAttribute("aria-current", "page");
  await expect.poll(async () => {
    const item = (await selected.boundingBox())!;
    const icon = (await selected.locator("svg").boundingBox())!;
    return Math.abs(item.x + item.width / 2 - icon.x - icon.width / 2);
  }).toBeLessThan(1);
  const group = menu.getByRole("button", { name: "组件示例", exact: true });
  await group.click();
  await page.getByRole("button", { name: "图表展示", exact: true }).click();
  await expect(page).toHaveURL(/#\/charts$/);
  await page.getByRole("button", { name: "展开菜单" }).click();
  await expect(menu.getByRole("button", { name: "图表展示" })).toHaveAttribute("aria-current", "page");
});
