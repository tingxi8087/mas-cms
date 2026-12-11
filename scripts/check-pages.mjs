import { chromium, expect } from "@playwright/test";

const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  await page.goto(process.argv[2]);
  await expect(page.getByRole("heading", { name: /后台开发模板/ })).toBeVisible();
  await page.getByRole("link", { name: "进入演示" }).click();
  await expect(page).toHaveURL(new URL("demo/#/home", process.argv[2]).href);
  await expect(page.getByRole("heading", { name: "后台首页" })).toBeVisible();
  await page.reload();
  await expect(page.getByRole("heading", { name: "后台首页" })).toBeVisible();
} finally {
  await browser.close();
}
