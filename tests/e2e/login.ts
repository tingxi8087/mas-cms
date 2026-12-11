import { expect, type Page } from "@playwright/test";

export async function login(page: Page) {
  await page.goto("/");
  await page.getByPlaceholder("用户名", { exact: true }).fill("admin");
  await page.getByPlaceholder("密码", { exact: true }).fill("mock-password");
  await page.getByRole("button", { name: /^登\s*录$/ }).click();
  await expect(page.getByRole("heading", { name: "后台首页" })).toBeVisible();
}
