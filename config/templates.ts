// Starter templates. Featured ones are shown under "Start a new document" and in File > New;
// the template gallery (/templates) shows them all, grouped by category.

export const TEMPLATE_CATEGORIES = ["CVs", "Letters", "Personal", "Work", "Project management", "Education"] as const;
export type TemplateCategory = (typeof TEMPLATE_CATEGORIES)[number];

export interface DocTemplate {
  id: string;
  name: string;
  variant: string;
  title: string;
  category: TemplateCategory;
  /** Shown on the home screen and in File > New, not only in the gallery. */
  featured?: boolean;
  html: string;
}

const task = (text = "") =>
  `<li data-checked="false" data-type="taskItem"><label><input type="checkbox"><span></span></label><div><p>${text}</p></div></li>`;
const row = (cells: string[], header = false) =>
  `<tr>${cells.map((c) => (header ? `<th><p>${c}</p></th>` : `<td><p>${c}</p></td>`)).join("")}</tr>`;

/** Text in a colour, and optionally a font and a size in points (what the toolbar's controls produce). */
const ink = (color: string, text: string, font?: string, size?: number) =>
  `<span style="color: ${color}${font ? `; font-family: ${font}` : ""}${size ? `; font-size: ${size}pt` : ""}">${text}</span>`;
/** A heading in a template's accent colour. */
const head = (level: 1 | 2 | 3, color: string, text: string, font?: string, size?: number, align?: "center") =>
  `<h${level}${align ? ` style="text-align: ${align}"` : ""}>${ink(color, text, font, size)}</h${level}>`;
/** A heavy line in the accent colour, for a band across the page. */
// As many characters as fit across the page at that size.
const band = (color: string, size = 14) => `<p>${ink(color, "━".repeat(Math.floor(330 / size)), undefined, size)}</p>`;
const grey = (text: string) => ink("#5f6368", text);

export const DOC_TEMPLATES: DocTemplate[] = [
  {
    id: "resume",
    category: "CVs",
    featured: true,
    name: "Resume",
    variant: "Classic",
    title: "Resume",
    html:
      `<h1>${ink("#000000", "Your Name", "Georgia", 26)}</h1><p>${grey("City, Country · email@example.com · (000) 000-0000")}</p>` +
      head(2, "#1c4587", "Summary", "Georgia") + "<p>Two or three sentences on what you do best and what you are looking for.</p>" +
      head(2, "#1c4587", "Experience", "Georgia") +
      `<h3>Job title, ${ink("#5f6368", "Company")}</h3><p>${grey("Month Year – Present")}</p><ul><li><p>What you achieved, with a number if you can.</p></li><li><p>Another result you are proud of.</p></li></ul>` +
      `<h3>Job title, ${ink("#5f6368", "Company")}</h3><p>${grey("Month Year – Month Year")}</p><ul><li><p>Responsibility or result.</p></li></ul>` +
      head(2, "#1c4587", "Education", "Georgia") + "<p><strong>Degree</strong>, School, Year</p>" +
      head(2, "#1c4587", "Skills", "Georgia") + "<p>Skill · Skill · Skill · Skill</p>",
  },
  {
    id: "cv-modern",
    category: "CVs",
    featured: true,
    name: "CV",
    variant: "Bold",
    title: "CV",
    html:
      `<p>${ink("#cc4125", "Hello,", undefined, 12)}</p><h1>${ink("#000000", "I'm Your Name", "Trebuchet MS", 28)}</h1>` +
      `<p>${ink("#cc4125", "Job title")} · City · email@example.com</p>` +
      head(2, "#cc4125", "Profile", "Trebuchet MS") + "<p>A short paragraph on your strengths and the role you want next.</p>" +
      head(2, "#cc4125", "Key skills", "Trebuchet MS") + "<ul><li><p>Skill and how you used it</p></li><li><p>Skill and how you used it</p></li><li><p>Skill and how you used it</p></li></ul>" +
      head(2, "#cc4125", "Work history", "Trebuchet MS") +
      `<p><strong>Job title</strong> · Company · ${grey("Year – Year")}</p><ul><li><p>Result you delivered.</p></li></ul>` +
      `<p><strong>Job title</strong> · Company · ${grey("Year – Year")}</p><ul><li><p>Result you delivered.</p></li></ul>` +
      head(2, "#cc4125", "Education", "Trebuchet MS") + `<p><strong>Qualification</strong> · School · ${grey("Year")}</p>`,
  },
  {
    id: "letter",
    category: "Letters",
    featured: true,
    name: "Letter",
    variant: "Mint",
    title: "Letter",
    html:
      band("#38a169", 10) +
      `<p>${ink("#276749", "<strong>Your Name</strong>")}<br>Street address<br>City, Postcode</p><p>${grey("Date")}</p>` +
      "<p>Recipient Name<br>Title, Company<br>Street address<br>City, Postcode</p>" +
      "<p>Dear Recipient Name,</p><p>Start with why you are writing, in one or two sentences.</p>" +
      "<p>Add the details the reader needs: what happened, what you are asking for, and by when.</p>" +
      "<p>Thank you for your time. I look forward to hearing from you.</p><p>Sincerely,</p>" +
      `<p>${ink("#276749", "<strong>Your Name</strong>")}</p>`,
  },
  {
    id: "project-proposal",
    category: "Project management",
    featured: true,
    name: "Project proposal",
    variant: "Ocean",
    title: "Project proposal",
    html:
      band("#0b8a8a", 26) +
      `<h1>${ink("#0b5560", "Project Name", "Verdana", 26)}</h1><p>${ink("#0b8a8a", "PROPOSAL · DATE")}</p>` +
      `<p>${grey("Your Name<br>Your Company<br>Street address, City")}</p>` +
      head(2, "#0b8a8a", "Overview", "Verdana") + "<p>What is not working today, for whom, and what we propose to do about it.</p>" +
      head(2, "#0b8a8a", "Goals", "Verdana") + "<ol><li><p>Goal one</p></li><li><p>Goal two</p></li></ol>" +
      head(2, "#0b8a8a", "Scope", "Verdana") + "<ul><li><p>In scope</p></li><li><p>Out of scope</p></li></ul>" +
      head(2, "#0b8a8a", "Timeline", "Verdana") +
      `<table><tbody>${row(["Milestone", "Date"], true)}${row(["Design", ""])}${row(["Build", ""])}${row(["Launch", ""])}</tbody></table>`,
  },
  {
    id: "brochure",
    category: "Work",
    featured: true,
    name: "Brochure",
    variant: "Sunset",
    title: "Product brochure",
    html:
      `<p>${ink("#674ea7", "<strong>Your Company</strong>")}<br>${grey("Street address · City · website.com")}</p>` +
      `<h1>${ink("#674ea7", "Product Brochure", "Georgia", 28)}</h1><p>${ink("#e8590c", "<strong>Month Year</strong>")}</p>` +
      head(2, "#e8590c", "Product overview") +
      "<p>One paragraph on what the product is, who it is for and the problem it solves.</p>" +
      head(3, "#674ea7", "Why customers love it") +
      "<ul><li><p><strong>Benefit:</strong> a short line on what it does for them.</p></li><li><p><strong>Benefit:</strong> another reason to choose it.</p></li><li><p><strong>Benefit:</strong> one more.</p></li></ul>" +
      head(3, "#674ea7", "Details") +
      `<table><tbody>${row(["Feature", "What you get"], true)}${row(["Feature one", ""])}${row(["Feature two", ""])}</tbody></table>` +
      band("#e8590c", 10),
  },
  {
    id: "meeting-notes",
    category: "Work",
    featured: true,
    name: "Meeting notes",
    variant: "Team sync",
    title: "Meeting notes",
    html:
      `<h1>${ink("#1155cc", "Meeting notes")}</h1><p><strong>Date:</strong> </p><p><strong>Attendees:</strong> </p>` +
      head(2, "#1155cc", "Agenda") + "<ol><li><p>Updates</p></li><li><p>Decisions needed</p></li></ol>" +
      head(2, "#1155cc", "Notes") + "<p></p>" +
      head(2, "#1155cc", "Action items") + `<ul data-type="taskList">${task("Owner: task")}</ul>`,
  },
  {
    id: "weekly-status",
    category: "Work",
    name: "Weekly status",
    variant: "Report",
    title: "Weekly status",
    html:
      `<h1>${ink("#38761d", "Weekly status")}</h1><p>${grey("Week of ")}</p>` +
      head(2, "#38761d", "Highlights") + "<ul><li><p></p></li></ul>" +
      head(2, "#cc0000", "Risks and blockers") + "<ul><li><p></p></li></ul>" +
      head(2, "#38761d", "Next week") + `<ul data-type="taskList">${task()}</ul>`,
  },
  {
    id: "product-brief",
    category: "Work",
    name: "Product brief",
    variant: "Spec",
    title: "Product brief",
    html:
      `<h1>${ink("#351c75", "Product brief", "Verdana")}</h1><blockquote><p>One sentence on what this is and who it is for.</p></blockquote>` +
      head(2, "#8e7cc3", "Goals") + "<ol><li><p></p></li></ol>" +
      head(2, "#8e7cc3", "Requirements") + "<ul><li><p><strong>Must:</strong> </p></li><li><p><strong>Should:</strong> </p></li></ul>" +
      head(2, "#8e7cc3", "Success metrics") + "<p></p>",
  },
  {
    id: "cover-letter",
    category: "Letters",
    name: "Cover letter",
    variant: "Job application",
    title: "Cover letter",
    html:
      `<p>${ink("#1c4587", "Your Name", "Georgia", 20)}</p><p>${grey("email@example.com · (000) 000-0000")}</p><p>${grey("Date")}</p><p>Hiring Manager<br>Company</p><p>Dear Hiring Manager,</p>` +
      "<p>I am applying for the <strong>Job title</strong> role. In one sentence, say why you are a strong fit.</p>" +
      "<p>Describe one or two achievements that match what the role needs, with numbers where you can.</p>" +
      `<p>Explain why this company in particular, and close by asking for a conversation.</p><p>Kind regards,</p><p>${ink("#1c4587", "Your Name", "Georgia")}</p>`,
  },
  {
    id: "trip-planner",
    category: "Personal",
    name: "Trip planner",
    variant: "Travel",
    title: "Trip planner",
    html:
      band("#3d85c6", 18) +
      `<h1>${ink("#0b5394", "Trip planner", "Trebuchet MS", 24)}</h1><p><strong>Destination:</strong> </p><p><strong>Dates:</strong> </p>` +
      head(2, "#e69138", "Itinerary") +
      `<table><tbody>${row(["Day", "Plan", "Booking"], true)}${row(["Day 1", "Arrive, check in", ""])}${row(["Day 2", "", ""])}${row(["Day 3", "", ""])}</tbody></table>` +
      head(2, "#e69138", "Packing list") + `<ul data-type="taskList">${task("Passport")}${task("Chargers")}${task()}</ul>` +
      head(2, "#e69138", "Budget") + "<p></p>",
  },
  {
    id: "todo-list",
    category: "Personal",
    name: "To-do list",
    variant: "Checklist",
    title: "To-do list",
    html:
      `<h1>${ink("#c27ba0", "To-do list", "Trebuchet MS", 24)}</h1>` +
      head(2, "#741b47", "Today") + `<ul data-type="taskList">${task("Most important thing")}${task("Second thing")}${task()}</ul>` +
      head(2, "#741b47", "This week") + `<ul data-type="taskList">${task()}${task()}</ul>` +
      head(2, "#741b47", "Someday") + `<ul data-type="taskList">${task()}</ul>`,
  },
  {
    id: "project-plan",
    category: "Project management",
    name: "Project plan",
    variant: "Tracker",
    title: "Project plan",
    html:
      `<h1>${ink("#0b5394", "Project plan")}</h1><p><strong>Owner:</strong> </p><p><strong>Target date:</strong> </p>` +
      head(2, "#0b5394", "Goal") + "<p>What done looks like, in one sentence.</p>" +
      head(2, "#0b5394", "Tasks") +
      `<table><tbody>${row(["Task", "Owner", "Due", "Status"], true)}${row(["Kick-off", "", "", "Not started"])}${row(["Design", "", "", "Not started"])}${row(["Build", "", "", "Not started"])}${row(["Launch", "", "", "Not started"])}</tbody></table>` +
      head(2, "#0b5394", "Risks") + "<ul><li><p></p></li></ul>",
  },
  {
    id: "retrospective",
    category: "Project management",
    name: "Retrospective",
    variant: "Team review",
    title: "Retrospective",
    html:
      `<h1>${ink("#134f5c", "Retrospective")}</h1><p><strong>Sprint or project:</strong> </p><p><strong>Date:</strong> </p>` +
      head(2, "#38761d", "What went well") + "<ul><li><p></p></li></ul>" +
      head(2, "#cc0000", "What did not go well") + "<ul><li><p></p></li></ul>" +
      head(2, "#1155cc", "What we will try next") + `<ul data-type="taskList">${task("Action, owner")}</ul>`,
  },
  {
    id: "essay",
    category: "Education",
    name: "Essay",
    variant: "Report",
    title: "Essay",
    html:
      `<p>Your Name</p><p>Teacher or course</p><p>Date</p><h1 style="text-align: center">${ink("#000000", "Essay title", "Times New Roman", 22)}</h1>` +
      "<p>Introduction: open with the question you are answering and end with your main argument in one sentence.</p>" +
      "<p>Body: give one idea per paragraph, each supported by evidence and explained in your own words.</p>" +
      "<p>Conclusion: restate the argument and say why it matters.</p>" +
      head(2, "#000000", "Works cited", "Times New Roman") + "<p>Author. <em>Title</em>. Publisher, Year.</p>",
  },
  {
    id: "lesson-plan",
    category: "Education",
    name: "Lesson plan",
    variant: "Class",
    title: "Lesson plan",
    html:
      `<h1>${ink("#b45f06", "Lesson plan", "Verdana")}</h1><p><strong>Subject:</strong> </p><p><strong>Grade:</strong> </p><p><strong>Duration:</strong> </p>` +
      head(2, "#b45f06", "Objectives") + "<p>By the end of the lesson, students will be able to:</p><ol><li><p></p></li></ol>" +
      head(2, "#b45f06", "Materials") + "<ul><li><p></p></li></ul>" +
      head(2, "#b45f06", "Plan") +
      `<table><tbody>${row(["Time", "Activity", "Notes"], true)}${row(["10 min", "Warm-up", ""])}${row(["20 min", "Main activity", ""])}${row(["10 min", "Wrap-up and check for understanding", ""])}</tbody></table>` +
      head(2, "#b45f06", "Homework") + "<p></p>",
  },
];

/** The templates shown outside the gallery. */
export const FEATURED_TEMPLATES = DOC_TEMPLATES.filter((t) => t.featured);
