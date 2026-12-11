import { expect, test } from "@playwright/test";

import { login } from "./login";

test.beforeEach(async ({ page }) => { await login(page); });

test("用户 CRUD 复用表格 hook 后仍支持翻页、查询、编辑和刷新", async ({ page }) => {
  await page.goto("/#/curd/users");
  const rows = page.getByRole("table").locator("tbody tr").filter({ has: page.getByRole("checkbox") });
  await expect(rows).toHaveCount(5);
  await page.getByRole('button', { name: '第 2 页' }).click();
  await expect(rows.first()).toContainText("小王");
  await page.getByRole("form", { name: "查询条件" }).getByPlaceholder("请输入姓名").fill("小红");
  await page.getByRole("button", { name: /^查\s*询$/ }).click();
  await expect(rows).toHaveCount(1);
  await expect(rows.first()).toContainText("小红");
  await rows.first().getByRole("button", { name: /编\s*辑/ }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByRole("textbox", { name: "描述" }).fill("编辑后的描述");
  await dialog.getByRole("button", { name: /保\s*存/ }).click();
  await expect(dialog).not.toBeVisible();
  await expect(rows.first()).toContainText("编辑后的描述");
  await page.getByRole("button", { name: /^重\s*置$/ }).click();
  await expect(rows).toHaveCount(5);
});


test("e-boxes 多组件同步、批量更新、重置和刷新", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", error => errors.push(error.message));
  await page.goto("/#/eBoxUse");
  await page.getByRole("button", { name: "增加计数", exact: true }).click();
  await expect(page.getByTestId("preview-count")).toHaveText("1");
  await page.getByLabel("每次增减").fill("5");
  await page.getByRole("button", { name: "增加计数", exact: true }).click();
  await expect(page.getByTestId("preview-count")).toHaveText("6");
  await page.getByLabel("减少计数").click();
  await expect(page.getByTestId("preview-count")).toHaveText("1");
  await page.getByLabel("工作空间名称").fill("测试空间");
  await expect(page.getByRole("heading", { name: "测试空间", exact: true })).toBeVisible();
  await page.getByRole("button", { name: "批量应用设置" }).click();
  await expect(page.getByText("通知已关闭", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "重置示例" }).click();
  await expect(page.getByTestId("preview-count")).toHaveText("0");
  await expect(page.getByLabel("每次增减")).toHaveValue("1");
  await page.screenshot({ path: test.info().outputPath("ebox-main.png") });
  await page.getByRole("button", { name: "增加计数", exact: true }).click();
  await page.reload();
  await expect(page.getByTestId("preview-count")).toHaveText("0");
  expect(errors).toEqual([]);
});

test("新增资料校验、头像预览、详情、批量状态和删除", async ({ page }) => {
  await page.goto('/#/curd/users');
  await page.getByRole('button', { name: '添加用户', exact: true }).click();
  const dialog = page.getByRole('dialog');
  await dialog.getByRole('button', { name: /^添\s*加$/ }).click();
  await expect(dialog.getByText('请输入姓名', { exact: true })).toBeVisible();
  await dialog.getByRole('textbox', { name: '姓名', exact: true }).fill('组件演示用户');
  await dialog.getByRole('textbox', { name: '账号', exact: true }).fill('demo_user');
  await dialog.getByRole('textbox', { name: '手机号', exact: true }).fill('13900000000');
  await dialog.getByRole('textbox', { name: '邮箱', exact: true }).fill('invalid');
  await dialog.getByRole('button', { name: /^添\s*加$/ }).click();
  await expect(dialog.getByText('请输入有效邮箱', { exact: true })).toBeVisible();
  await dialog.getByRole('textbox', { name: '邮箱', exact: true }).fill('demo@example.com');
  await dialog.getByRole('combobox', { name: '部门', exact: true }).click();
  await page.getByRole('option', { name: '产品与研发 / 研发部', exact: true }).click();
  await dialog.getByRole('checkbox', { name: '音乐' }).check();
  await expect(dialog.getByRole('checkbox', { name: '音乐', exact: true })).toBeChecked();
  await dialog.getByRole('switch').click();
  await dialog.locator('input[type=file]').setInputFiles({ name: 'avatar.png', mimeType: 'image/png', buffer: Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+a1eQAAAAASUVORK5CYII=', 'base64') });
  await expect(dialog.getByAltText('用户头像预览')).toHaveAttribute('src', /^data:image\/png/);
  await page.screenshot({ path: test.info().outputPath('user-form.png') });
  await dialog.getByRole('button', { name: /^添\s*加$/ }).click();
  await expect(dialog).not.toBeVisible();
  const row = page.getByRole('table').locator('tbody tr').filter({ has: page.getByRole('checkbox') }).filter({ hasText: '组件演示用户' });
  await expect(row).toBeVisible();
  await row.getByRole('button', { name: '组件演示用户', exact: true }).click();
  const drawer = page.getByRole('dialog', { name: '用户详情' });
  await expect(drawer).toContainText('demo@example.com');
  await expect(drawer).toContainText('音乐');
  await expect(drawer).toContainText('关闭');
  await drawer.getByRole('button', { name: '关闭', exact: true }).click();
  await row.getByRole('checkbox').check();
  await page.getByRole('button', { name: '批量停用', exact: true }).click();
  await page.getByRole('button', { name: /^确\s*定$/ }).click();
  await expect(row.getByRole('cell').getByText(/^(停用|启用)$/)).toHaveText('停用');
  await row.getByRole('checkbox').check();
  await page.getByRole('button', { name: '批量启用', exact: true }).click();
  await expect(row.getByRole('cell').getByText(/^(停用|启用)$/)).toHaveText('启用');
  await row.getByRole('button', { name: /^删\s*除$/ }).click();
  await page.getByRole('button', { name: '确认删除用户' }).click();
  await expect(row).toHaveCount(0);
});

test("复杂查询、字段设置与展开后的屏幕适配", async ({ page }) => {
  await page.goto('/#/curd/users');
  const search = page.getByRole('form', { name: '查询条件' });
  await search.getByRole('button', { name: '展开', exact: true }).click();
  await search.getByPlaceholder('最小年龄').fill('21');
  await search.getByPlaceholder('最大年龄').fill('21');
  await search.getByRole('button', { name: /^查\s*询$/ }).click();
  const rows = page.getByRole('table').locator('tbody tr').filter({ has: page.getByRole('checkbox') });
  await expect(rows).toHaveCount(1);
  await expect(rows.first()).toContainText('小红');
  await search.getByRole('button', { name: /^重\s*置$/ }).click();
  await expect(rows).toHaveCount(5);
  await search.getByRole('button', { name: '字段设置' }).click();
  const settings = page.getByRole('dialog', { name: '字段选择' });
  await settings.getByRole('checkbox', { name: '用户 ID', exact: true }).uncheck();
  await settings.getByRole('button', { name: /^确\s*定$/ }).click();
  await expect(search.getByPlaceholder('请输入用户 ID')).not.toBeVisible();
  await page.reload();
  await search.getByRole('button', { name: '展开', exact: true }).click();
  await expect(search.getByPlaceholder('请输入用户 ID')).not.toBeVisible();
  await expect(rows).toHaveCount(5);
  for (const viewport of [{ width: 1440, height: 900 }, { width: 1280, height: 720 }]) {
    await page.setViewportSize(viewport);
    await expect.poll(async () => { const box = await page.getByRole('navigation', { name: '分页' }).boundingBox(); return box ? box.y + box.height : Infinity; }).toBeLessThanOrEqual(viewport.height);
    await page.screenshot({ path: test.info().outputPath(`users-${viewport.width}.png`) });
  }
});

test("本页全选、切页清空、页容量恢复及连续打开弹窗", async ({ page }) => {
  await page.goto("/#/curd/users");
  const rows = page.getByRole("table").locator("tbody tr").filter({ has: page.getByRole("checkbox") });
  await expect(rows).toHaveCount(5);
  await page.getByRole("checkbox", { name: "选择本页全部用户" }).check();
  await expect(page.getByText("已选 5 项 · 仅当前页")).toBeVisible();
  await page.getByRole("button", { name: "第 2 页" }).click();
  await expect(rows.first()).toContainText("小王");
  await expect(page.getByText("已选 0 项 · 仅当前页")).toBeVisible();
  await page.getByRole("combobox", { name: "每页条数" }).click();
  await page.getByRole("option", { name: "10 条/页" }).click();
  await expect(rows).toHaveCount(10);
  await expect(rows.first()).toContainText("小蔡");
  await page.reload();
  await expect(rows).toHaveCount(10);
  await rows.nth(1).getByRole("button", { name: "编辑" }).click();
  let dialog = page.getByRole("dialog", { name: "编辑用户" });
  await expect(dialog.getByRole("textbox", { name: "姓名" })).toHaveValue("小红");
  await expect(dialog.getByText("产品与研发 / 研发部", { exact: true })).toBeVisible();
  await dialog.getByRole("textbox", { name: "姓名" }).fill("未保存草稿");
  await dialog.getByRole("button", { name: "取消" }).click();
  await expect(dialog).not.toBeVisible();
  await page.getByRole("button", { name: "添加用户", exact: true }).click();
  dialog = page.getByRole("dialog", { name: "添加用户" });
  await expect(dialog.getByRole("textbox", { name: "姓名" })).toHaveValue("");
  await expect(dialog.getByRole("textbox", { name: "账号" })).toHaveValue("");
  await dialog.getByRole("button", { name: "关闭" }).click();
  await rows.first().getByRole("button", { name: "编辑" }).click();
  await expect(page.getByRole("dialog").getByRole("textbox", { name: "姓名" })).toHaveValue("小蔡");
});

test("异步部门、日期范围和字段排序保留有效查询", async ({ page }) => {
  await page.goto("/#/curd/users");
  const search = page.getByRole("form", { name: "查询条件" });
  const rows = page.getByRole("table").locator("tbody tr").filter({ has: page.getByRole("checkbox") });
  await search.getByRole("button", { name: "展开", exact: true }).click();
  const department = search.getByRole("combobox", { name: "部门" });
  await department.fill("研发部");
  await page.getByRole("option", { name: "产品与研发 / 研发部" }).click();
  await search.getByPlaceholder("开始日期").fill("2026-02-02");
  await search.getByPlaceholder("结束日期").fill("2026-02-02");
  await search.getByPlaceholder("结束日期").press("Enter");
  await search.getByRole("button", { name: "查询", exact: true }).click();
  await expect(rows).toHaveCount(1);
  await expect(rows.first()).toContainText("小红");
  await search.getByPlaceholder("最小年龄").fill("26");
  await search.getByPlaceholder("最大年龄").fill("21");
  await search.getByRole("button", { name: "查询", exact: true }).click();
  await expect(search.getByRole("alert")).toHaveText("最小年龄不能大于最大年龄");
  await search.getByRole("button", { name: "重置", exact: true }).click();
  await expect(rows).toHaveCount(5);
  await search.getByRole("button", { name: "字段设置" }).click();
  const settings = page.getByRole("dialog", { name: "字段选择" });
  await expect(settings.getByRole("checkbox", { name: "姓名" })).toBeDisabled();
  const handle = settings.getByRole("button", { name: "调整账号顺序" });
  await handle.press("Space");
  await expect(handle).toHaveAttribute("aria-pressed", "true");
  await expect(settings.getByRole("status")).toContainText("area account");
  await page.keyboard.press("ArrowUp");
  await expect(settings.getByRole("status")).toContainText("area name");
  await page.keyboard.press("Space");
  await expect(settings.locator("ol li").first()).toContainText("账号");
  await settings.getByRole("button", { name: "确定" }).click();
  await page.reload();
  await expect(search.getByRole("textbox").first()).toHaveAccessibleName("账号");
});

test("用户表格在窄屏可横滚读取中间字段，超宽屏铺满容器", async ({ page }) => {
  await page.goto("/#/curd/users");
  const table = page.getByRole("table");
  const firstRow = table.locator("tbody tr").first();
  const more = firstRow.getByRole("button", { name: "更多", exact: true });
  await expect(more).toBeVisible();
  for (const width of [390, 768, 1505, 2300]) {
    await page.setViewportSize({ width, height: 900 });
    const name = table.getByRole("columnheader", { name: "姓名", exact: true });
    await expect.poll(() => name.evaluate(cell => getComputedStyle(cell).left !== "auto")).toBe(width !== 390);
    const sizes = await table.evaluate(el => [el.parentElement!.clientWidth, el.getBoundingClientRect().width]);
    expect(Math.abs(sizes[1] - Math.max(sizes[0], 1760))).toBeLessThanOrEqual(1);
    if (width === 390) {
      for (const label of ["账号", "部门", "手机号"]) {
        const header = table.getByRole("columnheader", { name: label, exact: true });
        await header.evaluate(cell => cell.scrollIntoView({ block: "nearest", inline: "center" }));
        expect(await header.evaluate(cell => {
          const box = cell.getBoundingClientRect();
          return cell.contains(document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2));
        })).toBe(true);
      }
    }
    await more.scrollIntoViewIfNeeded();
    const offset = await more.evaluate(button => {
      const range = document.createRange();
      range.selectNodeContents(button.querySelector(".pi-button__content")!);
      const text = range.getBoundingClientRect();
      const icon = button.querySelector("svg")!.getBoundingClientRect();
      return Math.abs(text.y + text.height / 2 - icon.y - icon.height / 2);
    });
    expect(offset).toBeLessThanOrEqual(1);
    await more.click();
    await expect(page.getByRole("menuitem", { name: "查看详情" })).toBeVisible();
    await page.keyboard.press("Escape");
  }
});
