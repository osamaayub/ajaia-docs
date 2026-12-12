// Starter templates shown under "Start a new document".

export interface DocTemplate {
  id: string;
  name: string;
  variant: string;
  title: string;
  html: string;
}

export const DOC_TEMPLATES: DocTemplate[] = [
  {
    id: "meeting-notes",
    name: "Meeting notes",
    variant: "Team sync",
    title: "Meeting notes",
    html:
      "<h1>Meeting notes</h1><p><strong>Date:</strong> </p><p><strong>Attendees:</strong> </p><h2>Agenda</h2><ol><li><p>Updates</p></li><li><p>Decisions needed</p></li></ol><h2>Notes</h2><p></p><h2>Action items</h2>" +
      '<ul data-type="taskList"><li data-checked="false" data-type="taskItem"><label><input type="checkbox"><span></span></label><div><p>Owner: task</p></div></li></ul>',
  },
  {
    id: "project-proposal",
    name: "Project proposal",
    variant: "One-pager",
    title: "Project proposal",
    html:
      '<h1 style="text-align: center">Project proposal</h1><p style="text-align: center"><em>Prepared by your name</em></p><h2>Problem</h2><p>What is not working today, and for whom?</p><h2>Proposal</h2><p>What we will build, and why this approach.</p><h2>Scope</h2><ul><li><p>In scope</p></li><li><p>Out of scope</p></li></ul><h2>Timeline</h2><ol><li><p>Week 1: design</p></li><li><p>Week 2: build</p></li><li><p>Week 3: launch</p></li></ol>',
  },
  {
    id: "weekly-status",
    name: "Weekly status",
    variant: "Report",
    title: "Weekly status",
    html:
      "<h1>Weekly status</h1><p>Week of </p><h2>Highlights</h2><ul><li><p></p></li></ul><h2>Risks and blockers</h2><ul><li><p></p></li></ul><h2>Next week</h2>" +
      '<ul data-type="taskList"><li data-checked="false" data-type="taskItem"><label><input type="checkbox"><span></span></label><div><p></p></div></li></ul>',
  },
  {
    id: "product-brief",
    name: "Product brief",
    variant: "Spec",
    title: "Product brief",
    html:
      "<h1>Product brief</h1><blockquote><p>One sentence on what this is and who it is for.</p></blockquote><h2>Goals</h2><ol><li><p></p></li></ol><h2>Requirements</h2><ul><li><p><strong>Must:</strong> </p></li><li><p><strong>Should:</strong> </p></li></ul><h2>Success metrics</h2><p></p>",
  },
];
