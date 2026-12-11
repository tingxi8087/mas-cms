import { expect, test } from "@playwright/test";

import { login } from "./login";

test.beforeEach(async ({ page }) => { await login(page); });

test("公告编辑器支持中文、格式、链接、粘贴和重置", async ({ page }) => {
  await page.goto("/#/editor");
  const body = page.getByRole("textbox", { name: "正文" });
  const output = page.locator("pre");
  await body.click();
  await body.press("ControlOrMeta+a");
  const input = await page.context().newCDPSession(page);
  await input.send("Input.imeSetComposition", { text: "团队公", selectionStart: 3, selectionEnd: 3 });
  await input.send("Input.insertText", { text: "团队公告" });
  await body.press("ControlOrMeta+a");
  await page.getByRole("button", { name: "加粗", exact: true }).click();
  await expect(output).toContainText("<strong>团队公告</strong>");
  await page.getByRole("button", { name: "撤销", exact: true }).click();
  await expect(output).not.toContainText("<strong>");
  await page.getByRole("button", { name: "重做", exact: true }).click();
  await expect(output).toContainText("<strong>");
  await page.getByRole("button", { name: "编辑链接" }).click();
  await page.getByLabel("链接地址").fill("https://example.org/guide");
  await page.getByRole("button", { name: "应用" }).click();
  await expect(body.getByRole("link")).toHaveAttribute("href", "https://example.org/guide");
  await body.press("End");
  await body.press("Enter");
  await body.evaluate(el => {
    const clipboardData = new DataTransfer();
    clipboardData.setData("text/plain", "粘贴内容");
    el.dispatchEvent(new ClipboardEvent("paste", { clipboardData, bubbles: true, cancelable: true }));
  });
  await expect(output).toContainText("粘贴内容");
  await page.getByRole("button", { name: "重置示例" }).click();
  await expect(body).toContainText("本周更新");
  await expect(output).not.toContainText("团队公告");
});
