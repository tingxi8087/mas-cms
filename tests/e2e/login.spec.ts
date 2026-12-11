import { expect, test } from "@playwright/test";
import { login } from "./login";

test("首次访问根地址或后台深链接均需登录", async ({ page }) => {
  for (const url of ["/", "/#/curd/users", "/#/noLayout", "/#/demo"]) {
    await page.goto(url);
    await expect(page).toHaveURL(/#\/login$/);
    await expect(page.getByRole("heading", { name: "登录工作台" })).toBeVisible();
    await expect(page.getByRole("navigation", { name: "后台导航" })).toHaveCount(0);
  }
});

test("登录后刷新保留会话，退出后后退和直达首页均需重新登录", async ({ page }) => {
  await login(page);
  await page.goto("/#/charts");
  await page.reload();
  await expect(page.getByRole("img", { name: "访问趋势", exact: true })).toBeVisible();
  await page.getByRole("button", { name: "管理员账户" }).click();
  await page.getByRole("menuitem", { name: "退出登录" }).click();
  await expect(page).toHaveURL(/#\/login$/);
  await page.goBack();
  await expect(page.getByRole("heading", { name: "登录工作台" })).toBeVisible();
  await page.goto("/#/home");
  await expect(page).toHaveURL(/#\/login$/);
});
