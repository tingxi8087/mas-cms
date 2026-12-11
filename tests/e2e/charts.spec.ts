import { expect, test } from "@playwright/test";

import { login } from "./login";

test.beforeEach(async ({ page }) => { await login(page); });

test("后台导览、导航分组、独立布局与本地文档", async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('/#/home');
  await expect(page.getByRole('heading', { name: '后台首页', exact: true })).toBeVisible();
  await page.getByRole('button', { name: '图表使用说明', exact: true }).click();
  await expect(page.getByRole('dialog')).toContainText('src/components/EChart');
  await page.getByRole('dialog').getByRole('button', { name: '关闭' }).click();
  await expect(page.getByRole('dialog')).not.toBeVisible();
  await page.screenshot({ path: test.info().outputPath('home.png') });
  for (const [path, title, group] of [['/curd/users', '用户管理', '组件示例'], ['/charts', '图表展示', '组件示例'], ['/eBoxUse', '状态管理', '开发示例'], ['/accessPage', '权限控制', '开发示例']]) {
    await page.goto(`/#${path}`);
    await expect(page.getByRole('navigation', { name: '后台导航' }).getByRole('button', { name: title, exact: true })).toHaveAttribute('aria-current', 'page');
    await expect(page.getByRole('navigation', { name: '后台导航' }).getByRole('button', { name: group, exact: true })).toHaveAttribute('aria-expanded', 'true');
    await expect(page.getByRole('navigation', {name: '面包屑'})).toContainText(`${group}`);
  }
  await page.goto('/#/noLayout');
  await expect(page.getByRole('navigation', { name: '后台导航' })).toHaveCount(0);
  await page.getByRole('link', { name: '返回首页' }).click();
  await expect(page).toHaveURL(/#\/home$/);
  expect(errors).toEqual([]);
});

test("图表绘制、范围切换、空状态、刷新与尺寸适配", async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('/#/charts');
  const chart = page.getByRole('img', { name: '访问趋势', exact: true });
  await expect(page.locator('canvas')).toHaveCount(4);
  await expect(chart.locator('canvas')).toBeVisible();
  const month = page.getByRole('radio', { name: '近 30 天' });
  await month.check();
  await expect(month).toBeChecked();
  await expect(page.getByRole('status', { name: '加载中' })).toHaveCount(0);
  const before = (await chart.boundingBox())!.width;
  await page.getByRole('button', { name: '收起菜单' }).click();
  await expect.poll(async () => (await chart.boundingBox())!.width).toBeGreaterThan(before);
  await expect.poll(async () => Math.abs((await chart.locator('canvas').boundingBox())!.width - (await chart.boundingBox())!.width)).toBeLessThan(1);
  await page.getByRole('switch', { name: '空数据演示' }).click();
  await expect(page.getByText('暂无数据', { exact: true })).toHaveCount(4);
  await expect(page.locator('canvas')).toHaveCount(0);
  await page.getByRole('switch', { name: '空数据演示' }).click();
  await page.getByRole('button', { name: '刷新数据', exact: true }).click();
  await expect(page.locator('canvas')).toHaveCount(4);
  await expect(page.getByRole('status', { name: '加载中' })).toHaveCount(0);
  await page.screenshot({ path: test.info().outputPath('charts.png'), fullPage: true });
  await page.setViewportSize({ width: 800, height: 900 });
  await expect.poll(async () => Math.abs((await chart.locator('canvas').boundingBox())!.width - (await chart.boundingBox())!.width)).toBeLessThan(1);
  await page.goto('/#/home');
  await page.goto('/#/charts');
  await expect(page.locator('canvas')).toHaveCount(4);
  expect(errors).toEqual([]);
});

test("文档 Markdown 渲染和相对文档链接", async ({ page }) => {
  await page.goto('/#/home');
  await page.getByRole('button', { name: '开发约定', exact: true }).click();
  const dialog = page.getByRole('dialog');
  await expect(dialog.getByRole('heading', { name: '项目开发约定', exact: true })).toBeVisible();
  await dialog.getByRole('link', { name: '复用指南', exact: true }).click();
  await expect(dialog.getByRole('heading', { name: '现有能力复用指南', exact: true })).toBeVisible();
  await expect(dialog.getByRole('table').first()).toBeVisible();
  await expect(dialog.locator('pre code').filter({hasText: 'useBasePageTable'}).first()).toBeVisible();
  await page.screenshot({ animations: 'disabled', path: test.info().outputPath('markdown.png') });
  await dialog.getByRole('link', { name: '图表说明', exact: true }).click();
  await expect(dialog.getByRole('heading', { name: '图表展示', exact: true })).toBeVisible();
  await dialog.getByRole('button', { name: '关闭' }).click();
  await expect(dialog).not.toBeVisible();
  await page.getByRole('button', { name: '开发约定', exact: true }).click();
  await expect(dialog.getByRole('heading', { name: '项目开发约定', exact: true })).toBeVisible();
  await expect(page).toHaveURL(/#\/home$/);
});

test("退出与演示登录、权限按钮及状态页", async ({ page }) => {
  await page.goto("/#/accessPage");
  await expect(page.getByRole("button", { name: "有 admin 权限可见" })).toBeEnabled();
  await expect(page.getByRole("button", { name: "无删除权限" })).toBeDisabled();
  await expect(page.getByRole("button", { name: "无权限时禁用" })).toBeDisabled();
  await page.getByRole("button", { name: "管理员账户" }).click();
  await page.getByRole("menuitem", { name: "退出登录" }).click();
  await expect(page).toHaveURL(/#\/login$/);
  await expect(page.getByRole("navigation", { name: "后台导航" })).toHaveCount(0);
  await page.getByRole("button", { name: /^登\s*录$/ }).click();
  await expect(page.getByText("请输入用户名", { exact: true })).toBeVisible();
  await page.getByPlaceholder("用户名", { exact: true }).fill("demo");
  await page.getByPlaceholder("密码", { exact: true }).fill("demo");
  await page.getByRole("button", { name: /^登\s*录$/ }).click();
  await expect(page.getByRole("heading", { name: "后台首页" })).toBeVisible();
  for (const [path, title] of [["/403", "403"], ["/unknown-route", "404"]]) {
    await page.goto("/#" + path);
    await expect(page.getByText(title, { exact: true }).last()).toBeVisible();
  }
});
