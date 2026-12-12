import { expect, test, type Page } from "@playwright/test";

async function signInAs(page: Page, name: string) {
  await page.context().clearCookies(); // sign out any previous user
  await page.goto("/login");
  // The home page loads its list in the browser; once it has, the page responds to input.
  const listed = page.waitForResponse((r) => r.url().endsWith("/api/documents") && r.request().method() === "GET");
  await page.getByRole("button", { name: new RegExp(name) }).click();
  await expect(page).toHaveURL("/");
  await listed;
}

test("create, format, rename, persist, share and open as a viewer", async ({ page }) => {
  const title = `E2E ${Date.now()}`;

  await signInAs(page, "Alice Khan");
  await page.getByRole("region", { name: "Start a new document" }).getByRole("button", { name: "Blank document" }).click();
  await expect(page.getByLabel("Document content")).toBeVisible();

  const titleInput = page.getByLabel("Document title");
  await titleInput.fill(title);
  await titleInput.press("Enter");

  await page.getByLabel("Document content").click();
  await page.getByRole("button", { name: /Text style/ }).click();
  await page.getByRole("option", { name: "Heading 1" }).click();
  await page.keyboard.type("Release plan");
  await page.keyboard.press("Enter");
  await page.getByRole("button", { name: "Bold (Ctrl+B)" }).click();
  await page.keyboard.type("Ship Friday");
  await expect(page.getByText("Saved", { exact: true })).toBeVisible();

  // Reload: title and formatting persist.
  await page.reload();
  await expect(page.locator(".doc-content h1")).toHaveText("Release plan");
  await expect(page.locator(".doc-content strong")).toHaveText("Ship Friday");
  await expect(page.getByLabel("Document title")).toHaveValue(title);

  // Share with Bob as a viewer.
  await page.getByRole("button", { name: "Share", exact: true }).first().click();
  await page.getByLabel("Add people").fill("bob@ajaia.test");
  await page.getByLabel("Access level").selectOption("viewer");
  await page.getByRole("dialog").getByRole("button", { name: "Share", exact: true }).click();
  await expect(page.getByText("Shared with Bob Smith")).toBeVisible();
  const url = page.url();

  // Bob sees it under "Shared with me" and cannot edit.
  await signInAs(page, "Bob Smith");
  await page.getByLabel("Filter by owner").selectOption("shared");
  await expect(page.getByText(title)).toBeVisible();
  await page.goto(url);
  await expect(page.getByText(/You have view access/)).toBeVisible();
  await expect(page.getByLabel("Document content")).toHaveAttribute("contenteditable", "false");
  await expect(page.getByRole("toolbar", { name: "Formatting" })).toHaveCount(0);
});

test("imports a Markdown file as a new document", async ({ page }) => {
  await signInAs(page, "Carol Lee");
  await page.locator('input[type="file"]').setInputFiles({
    name: "imported-notes.md",
    mimeType: "text/markdown",
    buffer: Buffer.from("# Imported heading\n\n- first\n- second\n"),
  });
  await expect(page.locator(".doc-content h1")).toHaveText("Imported heading");
  await expect(page.locator(".doc-content li")).toHaveCount(2);
  await expect(page.getByLabel("Document title")).toHaveValue("imported-notes");
});

test("rejects an unsupported file type with a clear message", async ({ page }) => {
  await signInAs(page, "Carol Lee");
  await page.locator('input[type="file"]').setInputFiles({ name: "photo.png", mimeType: "image/png", buffer: Buffer.from("x") });
  await expect(page.getByRole("alert").filter({ hasText: "Unsupported file type" })).toBeVisible();
});

test("menu bar, shortcuts help and list view work", async ({ page }) => {
  await signInAs(page, "Carol Lee");
  // Main menu drawer filters the home screen through the URL.
  await page.getByRole("button", { name: "Main menu" }).click();
  await page.getByRole("dialog", { name: "Main menu" }).getByRole("link", { name: "Shared with me" }).click();
  await expect(page).toHaveURL(/filter=shared/);
  await expect(page.getByLabel("Filter by owner")).toHaveValue("shared");
  await page.getByLabel("Filter by owner").selectOption("all");
  await expect(page).not.toHaveURL(/filter=/);

  await page.getByRole("button", { name: "List view" }).click();
  await expect(page.getByText("Last modified")).toBeVisible();
  await page.getByRole("button", { name: "Grid view" }).click();

  // Settings in the main menu change the layout right away and are remembered.
  await page.getByRole("button", { name: "Main menu" }).click();
  await page.getByRole("dialog", { name: "Main menu" }).getByRole("button", { name: "Settings" }).click();
  await page.getByRole("dialog", { name: "Settings" }).getByText("List", { exact: true }).click();
  await page.getByRole("button", { name: "Done" }).click();
  await expect(page.getByText("Last modified")).toBeVisible();
  await page.reload();
  await expect(page.getByText("Last modified")).toBeVisible();
  await page.getByRole("button", { name: "Grid view" }).click();

  // Start from a template.
  await page.getByRole("button", { name: "New document from template: Meeting notes" }).click();
  await expect(page.locator(".doc-content h1")).toHaveText("Meeting notes");
  await expect(page.locator('.doc-content ul[data-type="taskList"]')).toBeVisible();
  await expect(page.getByRole("navigation", { name: "Document tabs" }).getByText("Agenda")).toBeVisible();
  await expect(page.getByLabel("Document content")).toBeVisible();
  await page.getByRole("menuitem", { name: "Format" }).click();
  await expect(page.getByRole("menu", { name: "Format" })).toBeVisible();
  await page.keyboard.press("Escape");

  // Insert a link with Ctrl+K.
  await page.locator(".doc-content h1").click();
  await page.keyboard.press("End");
  await page.keyboard.press("Enter");
  await page.keyboard.press("Control+k");
  await page.getByRole("dialog", { name: "Insert link" }).getByLabel("Link", { exact: true }).fill("example.com");
  await page.getByRole("button", { name: "Apply" }).click();
  await expect(page.locator('.doc-content a[href="https://example.com/"]')).toBeVisible();
  await page.getByRole("menuitem", { name: "Help" }).click();
  await page.getByRole("menuitem", { name: /Keyboard shortcuts/ }).click();
  await expect(page.getByRole("dialog", { name: "Keyboard shortcuts" })).toBeVisible();
  await page.keyboard.press("Escape");

  // File > Move to trash removes the document and returns home.
  await page.getByRole("menuitem", { name: "File" }).click();
  await page.getByRole("menuitem", { name: "Move to trash" }).click();
  await page.getByRole("button", { name: "Delete document" }).click();
  await expect(page).toHaveURL("/");
});

test("File > New opens a blank document in a new tab, and Make a copy and Open work", async ({ page }) => {
  await signInAs(page, "Alice Khan");
  await page.getByRole("region", { name: "Start a new document" }).getByRole("button", { name: "Blank document" }).click();
  await expect(page.getByLabel("Document content")).toBeVisible();

  await page.getByRole("menuitem", { name: "File" }).click();
  await page.getByRole("menuitem", { name: "New", exact: true }).hover();
  const [fresh] = await Promise.all([
    page.waitForEvent("popup"),
    page.getByRole("menuitem", { name: "Document", exact: true }).click(),
  ]);
  await expect(fresh.getByLabel("Document title")).toHaveValue("Untitled document");
  // The cursor is already on the page, so typing works without clicking.
  await expect(fresh.getByLabel("Document content")).toBeFocused();
  await expect(fresh.getByRole("group", { name: "Start with a template" })).toBeVisible();
  await fresh.keyboard.type("Typed straight away");
  await expect(fresh.getByRole("group", { name: "Start with a template" })).toHaveCount(0);
  await expect(fresh.getByText("Saved", { exact: true })).toBeVisible();

  await fresh.getByRole("menuitem", { name: "File" }).click();
  const [copy] = await Promise.all([
    fresh.waitForEvent("popup"),
    fresh.getByRole("menuitem", { name: "Make a copy" }).click(),
  ]);
  await expect(copy.getByLabel("Document title")).toHaveValue("Copy of Untitled document");
  await expect(copy.locator(".doc-content")).toContainText("Typed straight away");

  await copy.keyboard.press("Control+o");
  const picker = copy.getByRole("dialog", { name: "Open a document" });
  await picker.getByLabel("Search your documents").fill("Untitled");
  await picker.getByRole("link").first().click();
  await expect(picker).toHaveCount(0);
});

test("signs out from the account menu", async ({ page }) => {
  await signInAs(page, "Alice Khan");
  await page.getByRole("button", { name: /Account: Alice Khan/ }).click();
  await page.getByRole("menuitem", { name: "Sign out" }).click();
  await expect(page).toHaveURL(/\/login/);
  // The session is gone: protected pages and the API now require sign-in again.
  await page.goto("/");
  await expect(page).toHaveURL(/\/login/);
  expect((await page.request.get("/api/documents")).status()).toBe(401);
});
