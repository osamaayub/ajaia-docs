import { readFileSync } from "node:fs";
import { expect, test, type Browser, type Page } from "@playwright/test";

async function signedIn(browser: Browser, name: string) {
  const page = await (await browser.newContext({ acceptDownloads: true })).newPage();
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/login");
  const listed = page.waitForResponse((r) => r.url().endsWith("/api/documents") && r.request().method() === "GET");
  await page.getByRole("button", { name: new RegExp(name) }).click();
  await expect(page).toHaveURL("/");
  await listed;
  return { page, errors };
}

/** Alice creates a document and shares it; returns both people with it open. */
async function together(browser: Browser, role: "editor" | "commenter" = "editor") {
  const alice = await signedIn(browser, "Alice Khan");
  const bob = await signedIn(browser, "Bob Smith");
  await alice.page.getByRole("region", { name: "Start a new document" }).getByRole("button", { name: "Blank document" }).click();
  await expect(alice.page.getByLabel("Document content")).toBeFocused();
  await alice.page.getByRole("button", { name: "Share", exact: true }).first().click();
  await alice.page.getByLabel("Add people").fill("bob@ajaia.test");
  await alice.page.getByLabel("Access level").selectOption(role);
  await alice.page.getByRole("dialog").getByRole("button", { name: "Share", exact: true }).click();
  await expect(alice.page.getByText("Shared with Bob Smith")).toBeVisible();
  await alice.page.getByRole("button", { name: "Done" }).click();
  await bob.page.goto(alice.page.url());
  await expect(bob.page.getByLabel("Document content")).toBeVisible();
  return { alice, bob };
}

const body = (page: Page) => page.getByLabel("Document content");
/** The document's text, without the name labels on other people's cursors. */
const text = (page: Page) =>
  body(page).evaluate((root) => {
    const copy = root.cloneNode(true) as HTMLElement;
    copy.querySelectorAll(".collaboration-carets__caret").forEach((c) => c.remove());
    return copy.textContent ?? "";
  });
const shows = (page: Page, wanted: string) => expect.poll(() => text(page)).toContain(wanted);
const reads = (page: Page, wanted: string) => expect.poll(() => text(page)).toBe(wanted);
const saved = (page: Page) => expect(page.getByText("Saved", { exact: true })).toBeVisible();

async function selectText(page: Page, text: string) {
  await body(page).evaluate((root, wanted) => {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const at = node.textContent!.indexOf(wanted);
      if (at === -1) continue;
      (root as HTMLElement).focus();
      window.getSelection()!.setBaseAndExtent(node, at, node, at + wanted.length);
      return;
    }
    throw new Error(`Text not found: ${wanted}`);
  }, text);
}

test("two people edit at the same time, see each other, and nothing is lost", async ({ browser }) => {
  const { alice, bob } = await together(browser);

  await body(alice.page).click();
  await alice.page.keyboard.type("Alice was here.");
  await shows(bob.page, "Alice was here.");
  await expect(alice.page.getByRole("group", { name: "People here now" })).toContainText("Bob Smith is here");
  await expect(bob.page.locator(".collaboration-carets__label")).toHaveText("Alice Khan");

  // Both type at once, in different paragraphs.
  await alice.page.keyboard.press("Enter");
  await body(bob.page).click();
  await bob.page.keyboard.press("Control+End");
  await Promise.all([
    alice.page.keyboard.type("First line from Alice.", { delay: 40 }),
    (async () => {
      await body(bob.page).locator("p").first().click();
      await bob.page.keyboard.press("Home");
      await bob.page.keyboard.type("Bob says hi. ", { delay: 40 });
    })(),
  ]);
  for (const { page } of [alice, bob]) {
    await shows(page, "Bob says hi. Alice was here.");
    await shows(page, "First line from Alice.");
  }
  await saved(alice.page);
  await saved(bob.page);

  // The saved copy has both, and opening it again does not save anything.
  const writes: string[] = [];
  alice.page.on("request", (r) => r.method() === "PATCH" && writes.push(r.url()));
  await alice.page.reload();
  await shows(alice.page, "Bob says hi. Alice was here.");
  await shows(alice.page, "First line from Alice.");
  await alice.page.waitForTimeout(2500);
  expect(writes).toEqual([]);
  expect([...alice.errors, ...bob.errors]).toEqual([]);
});

test("suggestions can be reviewed, and comments discussed", async ({ browser }) => {
  const { alice, bob } = await together(browser);
  await body(alice.page).click();
  await alice.page.keyboard.type("Ship on Friday");
  await shows(bob.page, "Ship on Friday");

  await bob.page.getByRole("button", { name: /^Editing mode/ }).click();
  await bob.page.getByRole("menuitemradio", { name: /Suggesting/ }).click();
  await selectText(bob.page, "Friday");
  await bob.page.keyboard.type("Monday");
  await expect(body(bob.page).locator("del[data-suggestion-id]")).toContainText("Friday");
  await expect(body(bob.page).locator("ins[data-suggestion-id]")).toContainText("Monday");
  await expect(body(alice.page).locator("ins[data-suggestion-id]")).toContainText("Monday");

  await alice.page.getByRole("button", { name: /Comments and suggestions \(/ }).click();
  const panel = alice.page.getByRole("complementary", { name: "Comments and suggestions" });
  await expect(panel.getByTestId("suggestion")).toContainText("Bob Smith suggested");
  await panel.getByRole("button", { name: "Accept" }).click();
  await reads(alice.page, "Ship on Monday");
  await reads(bob.page, "Ship on Monday");

  await selectText(alice.page, "Monday");
  await alice.page.keyboard.press("Control+Alt+m");
  await panel.getByLabel("Add a comment").fill("Is Monday realistic?");
  await panel.getByRole("button", { name: "Comment", exact: true }).click();
  await expect(panel.getByTestId("comment-thread")).toContainText("Is Monday realistic?");

  await expect(body(bob.page).locator(".comment-anchor")).toContainText("Monday");
  await body(bob.page).locator(".comment-anchor").click();
  const bobPanel = bob.page.getByRole("complementary", { name: "Comments and suggestions" });
  await bobPanel.getByLabel("Reply").fill("Yes, it is.");
  await bobPanel.getByRole("button", { name: "Reply" }).click();
  await expect(panel.getByTestId("comment-thread")).toContainText("Yes, it is.");
  await panel.getByRole("button", { name: "Resolve" }).click();
  await expect(body(bob.page).locator(".comment-anchor")).toHaveCount(0);
  expect([...alice.errors, ...bob.errors]).toEqual([]);
});

test("a commenter can comment on the text but not change it", async ({ browser }) => {
  const { alice, bob } = await together(browser, "commenter");
  await body(alice.page).click();
  await alice.page.keyboard.type("Draft for review");
  await shows(bob.page, "Draft for review");
  await expect(body(bob.page)).toHaveAttribute("contenteditable", "false");
  await expect(bob.page.getByText(/You can comment but not edit/)).toBeVisible();

  await selectText(bob.page, "review");
  await bob.page.keyboard.press("Control+Alt+m");
  const panel = bob.page.getByRole("complementary", { name: "Comments and suggestions" });
  await panel.getByLabel("Add a comment").fill("Who reviews?");
  await panel.getByRole("button", { name: "Comment", exact: true }).click();
  await expect(panel.getByTestId("comment-thread")).toContainText("Who reviews?");
  await expect(body(alice.page).locator(".comment-anchor")).toContainText("review");
  expect([...alice.errors, ...bob.errors]).toEqual([]);
});

test("version history restores an earlier version for everyone", async ({ browser }) => {
  const { alice, bob } = await together(browser);
  await body(alice.page).click();
  await alice.page.keyboard.type("Version one");
  await saved(alice.page);

  await alice.page.keyboard.press("Control+Alt+Shift+H");
  const history = alice.page.getByRole("dialog", { name: "Version history" });
  await history.getByLabel("Name the current version").fill("Good one");
  await history.getByRole("button", { name: "Save" }).click();
  await expect(history.getByRole("button", { name: /Good one/ })).toBeVisible();
  await history.getByRole("button", { name: "Close version history" }).click();

  await body(alice.page).click();
  await alice.page.keyboard.press("Control+a");
  await alice.page.keyboard.type("Something worse");
  await saved(alice.page);
  await reads(bob.page, "Something worse");

  await alice.page.getByRole("menuitem", { name: "File" }).click();
  await alice.page.getByRole("menuitem", { name: "Version history" }).click();
  await history.getByRole("button", { name: /Good one/ }).click();
  await expect(history.getByTestId("version-preview")).toHaveText("Version one");
  await history.getByRole("button", { name: "Restore this version" }).click();
  await expect(history).toHaveCount(0);
  await reads(alice.page, "Version one");
  await reads(bob.page, "Version one");

  // Editing carries on normally afterwards.
  await body(bob.page).click();
  await bob.page.keyboard.press("Control+End");
  await bob.page.keyboard.type(" again");
  await shows(alice.page, "Version one again");
  expect([...alice.errors, ...bob.errors]).toEqual([]);
});

test("tables, pictures and PDF, Word and Markdown downloads", async ({ browser }) => {
  const { page, errors } = await signedIn(browser, "Alice Khan");
  await page.getByRole("region", { name: "Start a new document" }).getByRole("button", { name: "Blank document" }).click();
  await expect(body(page)).toBeFocused();
  await page.keyboard.type("Report");
  await page.keyboard.press("Enter");

  const png = Buffer.from(
    "iVBORw0KGgoAAAANSUhEUgAAAAgAAAAICAYAAADED76LAAAAEklEQVR42mNkYPhfz4AHMI4MBQDZ5RAB2Cz1JwAAAABJRU5ErkJggg==",
    "base64",
  );
  await page.locator('input[type="file"][accept*=".png"]').setInputFiles({ name: "chart.png", mimeType: "image/png", buffer: png });
  await expect(body(page).locator('img[src^="/api/images/"]')).toBeVisible();

  await page.keyboard.press("Control+End");
  await page.getByRole("button", { name: "Insert table" }).click();
  await expect(body(page)).toBeFocused(); // the button must not take the cursor out of the document
  await page.keyboard.type("Name");
  await expect(body(page).locator("th").first()).toHaveText("Name");
  await page.getByRole("toolbar", { name: "Table" }).getByRole("button", { name: "Add row below" }).click();
  await expect(body(page).locator("tr")).toHaveCount(4);
  await saved(page);

  await page.reload();
  await expect(body(page).locator("tr")).toHaveCount(4);
  await expect(body(page).locator('img[src^="/api/images/"]')).toBeVisible();

  async function download(item: string) {
    await page.getByRole("menuitem", { name: "File" }).click();
    await page.getByRole("menuitem", { name: "Download" }).hover();
    const [file] = await Promise.all([page.waitForEvent("download"), page.getByRole("menuitem", { name: item }).click()]);
    return readFileSync(await file.path());
  }
  const pdf = await download("PDF (.pdf)");
  expect(pdf.subarray(0, 5).toString()).toBe("%PDF-");
  expect(pdf.toString("latin1")).toContain("/Subtype /Image");
  const docx = await download("Microsoft Word (.docx)");
  expect(docx.subarray(0, 2).toString()).toBe("PK");
  expect(docx.toString("latin1")).toContain("word/media/");
  const markdown = (await download("Markdown (.md)")).toString();
  expect(markdown).toContain("| Name |");
  expect(errors).toEqual([]);
});
