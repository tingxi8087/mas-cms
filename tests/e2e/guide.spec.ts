import { expect, test } from "@playwright/test";

test("使用文档、章节深链接和后台演示可往返", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", error => errors.push(error.message));
  await page.goto("/");
  await expect(page.getByRole("heading", { name: /mas-cms.*后台开发模板/ })).toBeVisible();
  await expect(page.getByRole("navigation", { name: "后台导航" })).toHaveCount(0);
  const preview = page.getByRole("img", { name: /访问趋势、部门分布/ });
  await expect.poll(() => preview.evaluate(image => (image as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);

  await page.getByRole("navigation", { name: "使用文档目录" }).getByRole("link", { name: "新增一个页面" }).click();
  await page.reload();
  await expect(page.getByRole("heading", { name: "新增一个页面" })).toBeInViewport();
  await expect(page.getByRole("link", { name: "路由配置" })).toHaveAttribute("href", /github\.com\/tingxi8087\/mas-cms\/blob\/main\/src\/router\/index\.tsx$/);

  await page.getByRole("link", { name: "进入演示" }).click();
  await expect(page).toHaveURL(/#\/demo$/);
  await page.getByRole("link", { name: "使用文档", exact: true }).click();
  await expect(page.getByRole("heading", { name: /后台开发模板/ })).toBeVisible();
  await page.getByRole("link", { name: "查看趋势与数据分布" }).click();
  await expect(page).toHaveURL(/#\/charts$/);
  await expect(page.locator("canvas")).toHaveCount(4);
  expect(errors).toEqual([]);
});

test("窄屏文档目录、代码示例和演示入口可用", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/");
  await expect(page.getByRole("link", { name: "进入演示" })).toBeInViewport();
  await expect(page.getByRole("img", { name: /访问趋势、部门分布/ })).toBeInViewport();
  await page.getByRole("navigation", { name: "使用文档目录" }).getByRole("link", { name: "快速开始" }).click();
  await expect(page.getByRole("heading", { name: "快速开始" })).toBeInViewport();
  await expect(page.locator("#quick-start pre")).toContainText("cnpm install");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
});
