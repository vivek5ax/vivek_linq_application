const {
  Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell,
  HeadingLevel, AlignmentType, BorderStyle, WidthType, ShadingType,
  LevelFormat, PageBreak, TabStopType, TabStopPosition
} = require('docx');
const fs = require('fs');

// ─── COLORS ────────────────────────────────────────────────────────────────
const C = {
  m1: '1D6FA3',   // blue  - Member 1
  m2: '1A7A4A',   // green - Member 2
  m3: 'A05C10',   // amber - Member 3
  m4: 'B03030',   // red   - Member 4
  m5: '4A38A8',   // purple- Member 5
  shared: '2E2E2E',
  headerBg1: 'D0E8F5',
  headerBg2: 'C8EAD8',
  headerBg3: 'FAE3C0',
  headerBg4: 'F5CECE',
  headerBg5: 'DDD8F8',
  headerBgShared: 'ECECEC',
  stepBg: 'F7F7F7',
  noteBg: 'FFF8E1',
  warnBg: 'FDE8E8',
  codeBg: 'F0F0F0',
  tableBorder: 'CCCCCC',
  lightGray: 'E8E8E8',
  white: 'FFFFFF',
};

const brd = { style: BorderStyle.SINGLE, size: 1, color: C.tableBorder };
const borders = { top: brd, bottom: brd, left: brd, right: brd };
const noBorder = { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' };
const noBorders = { top: noBorder, bottom: noBorder, left: noBorder, right: noBorder };

// ─── HELPERS ───────────────────────────────────────────────────────────────
function pageBreak() {
  return new Paragraph({ children: [new PageBreak()] });
}

function spacer(pts = 120) {
  return new Paragraph({ spacing: { before: pts, after: 0 }, children: [new TextRun('')] });
}

function h1(text, color = C.shared) {
  return new Paragraph({
    heading: HeadingLevel.HEADING_1,
    spacing: { before: 320, after: 160 },
    children: [new TextRun({ text, bold: true, size: 36, color, font: 'Arial' })]
  });
}

function h2(text, color = C.shared) {
  return new Paragraph({
    heading: HeadingLevel.HEADING_2,
    spacing: { before: 240, after: 120 },
    children: [new TextRun({ text, bold: true, size: 28, color, font: 'Arial' })]
  });
}

function h3(text, color = C.shared) {
  return new Paragraph({
    spacing: { before: 200, after: 80 },
    children: [new TextRun({ text, bold: true, size: 24, color, font: 'Arial' })]
  });
}

function body(text, opts = {}) {
  return new Paragraph({
    spacing: { before: 60, after: 60 },
    children: [new TextRun({ text, size: 22, font: 'Arial', ...opts })]
  });
}

function bodyMixed(runs) {
  return new Paragraph({
    spacing: { before: 60, after: 60 },
    children: runs.map(r => new TextRun({ size: 22, font: 'Arial', ...r }))
  });
}

function bullet(text, level = 0) {
  return new Paragraph({
    numbering: { reference: 'bullets', level },
    spacing: { before: 40, after: 40 },
    children: [new TextRun({ text, size: 22, font: 'Arial' })]
  });
}

function bulletMixed(runs, level = 0) {
  return new Paragraph({
    numbering: { reference: 'bullets', level },
    spacing: { before: 40, after: 40 },
    children: runs.map(r => new TextRun({ size: 22, font: 'Arial', ...r }))
  });
}

function numbered(text, level = 0) {
  return new Paragraph({
    numbering: { reference: 'numbers', level },
    spacing: { before: 60, after: 60 },
    children: [new TextRun({ text, size: 22, font: 'Arial' })]
  });
}

function numberedMixed(runs, level = 0) {
  return new Paragraph({
    numbering: { reference: 'numbers', level },
    spacing: { before: 60, after: 60 },
    children: runs.map(r => new TextRun({ size: 22, font: 'Arial', ...r }))
  });
}

function code(text) {
  return new Paragraph({
    spacing: { before: 60, after: 60 },
    children: [new TextRun({ text, font: 'Courier New', size: 20, color: '1A1A1A' })]
  });
}

function noteBox(text, bgColor = C.noteBg, labelText = 'NOTE') {
  const border = { style: BorderStyle.SINGLE, size: 3, color: 'AAAAAA' };
  return new Table({
    width: { size: 9360, type: WidthType.DXA },
    columnWidths: [9360],
    rows: [new TableRow({
      children: [new TableCell({
        borders: { top: border, bottom: border, left: border, right: border },
        shading: { fill: bgColor, type: ShadingType.CLEAR },
        margins: { top: 120, bottom: 120, left: 180, right: 180 },
        children: [
          new Paragraph({ spacing: { before: 0, after: 60 }, children: [
            new TextRun({ text: `${labelText}: `, bold: true, size: 20, font: 'Arial' }),
            new TextRun({ text, size: 20, font: 'Arial' })
          ]})
        ]
      })]
    })]
  });
}

function codeBox(lines) {
  const codeLines = Array.isArray(lines) ? lines : [lines];
  const border = { style: BorderStyle.SINGLE, size: 2, color: 'AAAAAA' };
  return new Table({
    width: { size: 9360, type: WidthType.DXA },
    columnWidths: [9360],
    rows: [new TableRow({
      children: [new TableCell({
        borders: { top: border, bottom: border, left: border, right: border },
        shading: { fill: C.codeBg, type: ShadingType.CLEAR },
        margins: { top: 100, bottom: 100, left: 180, right: 180 },
        children: codeLines.map(line => new Paragraph({
          spacing: { before: 20, after: 20 },
          children: [new TextRun({ text: line, font: 'Courier New', size: 18, color: '1A1A1A' })]
        }))
      })]
    })]
  });
}

function memberBanner(num, name, color, bgColor) {
  const border = { style: BorderStyle.SINGLE, size: 4, color };
  return new Table({
    width: { size: 9360, type: WidthType.DXA },
    columnWidths: [9360],
    rows: [new TableRow({
      children: [new TableCell({
        borders: { top: border, bottom: border, left: border, right: border },
        shading: { fill: bgColor, type: ShadingType.CLEAR },
        margins: { top: 160, bottom: 160, left: 240, right: 240 },
        children: [
          new Paragraph({ alignment: AlignmentType.CENTER, children: [
            new TextRun({ text: `MEMBER ${num}`, bold: true, size: 32, color, font: 'Arial' })
          ]}),
          new Paragraph({ alignment: AlignmentType.CENTER, children: [
            new TextRun({ text: name, bold: true, size: 26, color, font: 'Arial' })
          ]})
        ]
      })]
    })]
  });
}

function stepTable(steps) {
  const rows = steps.map((step, i) => {
    const [title, ...descLines] = Array.isArray(step) ? step : [step];
    const descChildren = descLines.map(d =>
      typeof d === 'string'
        ? new Paragraph({ spacing: { before: 40, after: 20 }, children: [new TextRun({ text: d, size: 20, font: 'Arial' })] })
        : d
    );
    return new TableRow({
      children: [
        new TableCell({
          borders,
          width: { size: 700, type: WidthType.DXA },
          shading: { fill: C.lightGray, type: ShadingType.CLEAR },
          margins: { top: 80, bottom: 80, left: 120, right: 120 },
          verticalAlign: 'top',
          children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [
            new TextRun({ text: `${i + 1}`, bold: true, size: 24, font: 'Arial', color: C.shared })
          ]})]
        }),
        new TableCell({
          borders,
          width: { size: 8660, type: WidthType.DXA },
          shading: { fill: C.white, type: ShadingType.CLEAR },
          margins: { top: 80, bottom: 80, left: 180, right: 120 },
          children: [
            new Paragraph({ spacing: { before: 0, after: 40 }, children: [
              new TextRun({ text: title, bold: true, size: 22, font: 'Arial' })
            ]}),
            ...descChildren
          ]
        })
      ]
    });
  });

  return new Table({
    width: { size: 9360, type: WidthType.DXA },
    columnWidths: [700, 8660],
    rows
  });
}

function fieldTable(fields) {
  const headerRow = new TableRow({
    children: [
      new TableCell({ borders, width: { size: 2600, type: WidthType.DXA }, shading: { fill: C.lightGray, type: ShadingType.CLEAR }, margins: { top: 80, bottom: 80, left: 120, right: 120 }, children: [new Paragraph({ children: [new TextRun({ text: 'Field Name', bold: true, size: 20, font: 'Arial' })] })] }),
      new TableCell({ borders, width: { size: 2200, type: WidthType.DXA }, shading: { fill: C.lightGray, type: ShadingType.CLEAR }, margins: { top: 80, bottom: 80, left: 120, right: 120 }, children: [new Paragraph({ children: [new TextRun({ text: 'Type', bold: true, size: 20, font: 'Arial' })] })] }),
      new TableCell({ borders, width: { size: 4560, type: WidthType.DXA }, shading: { fill: C.lightGray, type: ShadingType.CLEAR }, margins: { top: 80, bottom: 80, left: 120, right: 120 }, children: [new Paragraph({ children: [new TextRun({ text: 'Notes', bold: true, size: 20, font: 'Arial' })] })] }),
    ]
  });

  const dataRows = fields.map(([name, type, notes]) => new TableRow({
    children: [
      new TableCell({ borders, width: { size: 2600, type: WidthType.DXA }, shading: { fill: C.white, type: ShadingType.CLEAR }, margins: { top: 60, bottom: 60, left: 120, right: 120 }, children: [new Paragraph({ children: [new TextRun({ text: name, size: 20, font: 'Courier New', color: '1A1A1A' })] })] }),
      new TableCell({ borders, width: { size: 2200, type: WidthType.DXA }, shading: { fill: C.white, type: ShadingType.CLEAR }, margins: { top: 60, bottom: 60, left: 120, right: 120 }, children: [new Paragraph({ children: [new TextRun({ text: type, size: 20, font: 'Arial', color: '555555' })] })] }),
      new TableCell({ borders, width: { size: 4560, type: WidthType.DXA }, shading: { fill: C.white, type: ShadingType.CLEAR }, margins: { top: 60, bottom: 60, left: 120, right: 120 }, children: [new Paragraph({ children: [new TextRun({ text: notes, size: 20, font: 'Arial' })] })] }),
    ]
  }));

  return new Table({
    width: { size: 9360, type: WidthType.DXA },
    columnWidths: [2600, 2200, 4560],
    rows: [headerRow, ...dataRows]
  });
}

function dividerLine(color = 'CCCCCC') {
  return new Paragraph({
    spacing: { before: 120, after: 120 },
    border: { bottom: { style: BorderStyle.SINGLE, size: 4, color, space: 1 } },
    children: [new TextRun('')]
  });
}

// ─── DOCUMENT CONTENT ──────────────────────────────────────────────────────

// ── COVER PAGE ──
const coverPage = [
  spacer(1200),
  new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: 'linq', bold: true, size: 96, font: 'Arial', color: '1D1D1D' })] }),
  spacer(80),
  new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: 'College Club Event Platform on ServiceNow', size: 32, font: 'Arial', color: '555555' })] }),
  spacer(240),
  new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: 'Team Implementation Guide', bold: true, size: 40, font: 'Arial', color: '1D1D1D' })] }),
  spacer(160),
  new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: 'Step-by-step build instructions for all 5 team members', size: 24, font: 'Arial', color: '777777' })] }),
  spacer(400),
  new Table({
    width: { size: 6000, type: WidthType.DXA },
    columnWidths: [1200, 4800],
    rows: [
      ['Member 1', 'College + Club Governance', C.m1, C.headerBg1],
      ['Member 2', 'Event Lifecycle + Approvals', C.m2, C.headerBg2],
      ['Member 3', 'Registration + Dynamic Forms', C.m3, C.headerBg3],
      ['Member 4', 'QR Attendance + Scanner', C.m4, C.headerBg4],
      ['Member 5', 'Dashboards + Student Portal', C.m5, C.headerBg5],
    ].map(([num, role, color, bg]) => new TableRow({
      children: [
        new TableCell({ borders: noBorders, width: { size: 1200, type: WidthType.DXA }, shading: { fill: bg, type: ShadingType.CLEAR }, margins: { top: 80, bottom: 80, left: 120, right: 120 },
          children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: num, bold: true, size: 22, font: 'Arial', color })] })] }),
        new TableCell({ borders: noBorders, width: { size: 4800, type: WidthType.DXA }, shading: { fill: bg, type: ShadingType.CLEAR }, margins: { top: 80, bottom: 80, left: 180, right: 120 },
          children: [new Paragraph({ children: [new TextRun({ text: role, size: 22, font: 'Arial', color })] })] }),
      ]
    }))
  }),
  spacer(300),
  new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: 'Platform: ServiceNow PDI   |   Scope: Portfolio Project   |   Team Size: 5', size: 20, font: 'Arial', color: '999999' })] }),
];

// ── COMMON SETUP ──
const commonSetup = [
  pageBreak(),
  h1('Part 0 — Common Setup (All 5 Members, Week 1)'),
  body('Every member must complete Part 0 before starting their individual section. Do not skip any step here — the rest of the build depends on this foundation being in place.'),
  spacer(),
  noteBox('Complete every step in this section together as a team, ideally in a single 2–3 hour session. It is much easier to troubleshoot PDI setup issues when the whole team is present.', C.noteBg, 'TIP'),
  spacer(),

  h2('Step 1 — Create your ServiceNow PDI'),
  body('A Personal Developer Instance (PDI) is a free ServiceNow environment for learning and building. Each member needs one for their own learning, but your actual app will be built in ONE shared instance (Member 1\'s).'),
  spacer(60),
  stepTable([
    ['Go to developer.servicenow.com', 'Open a browser and go to developer.servicenow.com. Click "Sign Up" in the top-right corner.'],
    ['Create your account', 'Fill in your name, email address, and create a password. Use your personal email — you will use this login frequently.'],
    ['Verify your email', 'Check your inbox for a verification email from ServiceNow. Click the link to confirm your account.'],
    ['Log in and request an instance', 'After logging in, click "Request Instance" on the dashboard. Choose the latest available release (e.g. Washington or Vancouver). Wait 10–30 minutes for provisioning.'],
    ['Save your instance URL', 'Once provisioned, you will see a URL like https://devXXXXXX.service-now.com. Save this URL and your admin credentials in a shared team document — you will need them every session.'],
    ['Log in to your instance', 'Go to your instance URL and log in with username "admin" and your PDI password. You should see the ServiceNow home screen.'],
  ]),
  spacer(),
  noteBox('PDIs go into hibernation after a period of inactivity. If your instance shows as "asleep" when you return, go to developer.servicenow.com and click "Wake Instance". It takes about 5 minutes to come back online.', C.noteBg, 'IMPORTANT'),

  spacer(),
  h2('Step 2 — Complete the beginner learning path'),
  body('Before building anything, every member should spend 2–3 days going through these free resources on NowLearning. This is not optional — you will not understand what you are building without it.'),
  spacer(60),
  stepTable([
    ['Go to nowlearning.servicenow.com', 'Create a free account using the same email as your PDI. The learning platform is completely free.'],
    ['Complete "ServiceNow Basics"', 'Search for "ServiceNow Basics" and complete the module. This covers: navigation, tables, records, forms, and lists. Takes about 2 hours.'],
    ['Complete "App Engine Studio Basics"', 'Search for "App Engine Studio" and complete the intro module. This is the tool you will use to build all tables, flows, and pages. Takes about 1–2 hours.'],
    ['Complete "Flow Designer Basics"', 'Search for "Flow Designer" and complete the intro. This covers building automated workflows without code. Takes about 1 hour.'],
    ['Watch the Service Portal intro video', 'Search for "Service Portal" on NowLearning and watch the overview video (30 min). Members 3, 4, and 5 should also complete the full Service Portal module.'],
  ]),

  spacer(),
  h2('Step 3 — Create the scoped application (Member 1 does this, others watch)'),
  body('Member 1 creates the application in their PDI. All other members will log into the same PDI and work inside this app. This is done once by Member 1.'),
  spacer(60),
  stepTable([
    ['Open App Engine Studio', 'In the ServiceNow navigation bar (top left), click the grid icon. Search for "App Engine Studio". Click it to open the AES home page.'],
    ['Click "Create app"', 'On the App Engine Studio home screen, click the blue "Create app" button.'],
    ['Fill in app details', 'App name: linq\nScope: x_linq\nDescription: College club event management platform\nClick "Continue".'],
    ['Set roles option', 'On the next screen, select "Create roles". ServiceNow will ask if you want default roles — click "Continue" for now. You will add the specific roles in Step 4.'],
    ['Click "Go to app home"', 'AES will create the app and take you to the app home page. You should see "linq" in the top navigation. This is your workspace for the rest of the project.'],
    ['Share instance access', 'Go to User Administration → Users. Create user accounts for each of the other 4 members with admin role so they can log into the same PDI and work on the app.'],
  ]),

  spacer(),
  h2('Step 4 — Create all 5 roles (whole team does this together)'),
  body('Roles control what each type of user can see and do. Create all 5 roles now, before anyone starts building their module. This takes about 15 minutes.'),
  spacer(60),
  stepTable([
    ['Open the linq app in AES', 'Make sure you are inside the linq app in App Engine Studio. You should see "linq" in the app header at the top.'],
    ['Navigate to Roles', 'In the left panel of AES, look for the "Security" section. Click "Roles". You will see an empty list.'],
    ['Create role 1: platform_admin', 'Click "Add". Name: x_linq.platform_admin. Description: Full platform access. Click "Save".'],
    ['Create role 2: college_admin', 'Click "Add" again. Name: x_linq.college_admin. Description: Manage college, approve clubs and events. Click "Save".'],
    ['Create role 3: club_admin', 'Click "Add". Name: x_linq.club_admin. Description: Manage club, create events. Click "Save".'],
    ['Create role 4: club_member', 'Click "Add". Name: x_linq.club_member. Description: Club operational member, can scan attendance. Click "Save".'],
    ['Create role 5: student', 'Click "Add". Name: x_linq.student. Description: Browse events, register, view QR. Click "Save".'],
    ['Verify all 5 roles exist', 'Your Roles list should now show all 5 roles. Take a screenshot and share with the team so everyone can confirm.'],
  ]),

  spacer(),
  h2('Step 5 — Set up your team coordination system'),
  body('With no fixed deadline, it is easy to lose track of progress. Set this up on Day 1.'),
  spacer(60),
  stepTable([
    ['Create a shared progress tracker', 'Create a Google Sheet or Notion page with columns: Member, Current Step, Blockers, Last Updated. Everyone updates this daily.'],
    ['Create a team chat group', 'WhatsApp or Discord — wherever your team communicates. Name it "linq build". This is where you post blockers, screenshots of progress, and questions.'],
    ['Agree on a check-in schedule', 'Decide on a fixed time (e.g. every evening at 8pm) for a 15-minute call or voice note update. Consistency matters more than duration.'],
    ['Document the shared PDI credentials', 'Store the shared instance URL, admin username, and password somewhere all 5 members can access. Google Keep or a shared notes app works fine.'],
  ]),
  spacer(),
  noteBox('After completing Part 0, Member 1 should start their module immediately. All other members can continue NowLearning while Member 1 builds the College table. The college field on the user record must exist before Members 2–5 can build anything meaningful.', C.noteBg, 'WHAT NEXT'),
];

// ── MEMBER 1 ──
const member1 = [
  pageBreak(),
  memberBanner(1, 'College + Club Governance', C.m1, C.headerBg1),
  spacer(120),
  body('You are building the foundation layer. Every other module in the app depends on what you create here. Finish your tables and the college field on sys_user before anyone else starts their individual modules.'),
  body('Estimated time: 2–3 weeks | ServiceNow tools: App Engine Studio, Flow Designer, ACLs, Business Rules'),
  spacer(),
  noteBox('Build in the exact order shown. Do not skip ahead. Steps 1–3 are blockers for the whole team — complete them first and notify everyone when done.', C.warnBg, 'ORDER MATTERS'),

  spacer(),
  h2('Step 1 — Build the College table', C.m1),
  body('The College table is the root of the entire app. Every club, event, and student traces back to a college record.'),
  spacer(60),
  stepTable([
    ['Open App Engine Studio and go to your app', 'Log into the shared PDI. Open App Engine Studio. Make sure you can see "linq" in the app header. If not, click the app selector and choose linq.'],
    ['Create a new table', 'In the left panel, click "Data". Then click "Add" → "Create a table". This opens the table creation wizard.'],
    ['Name the table', 'Table label: College\nTable name will auto-fill as: x_linq_college\nCheck "Auto number" to OFF — we do not need auto-numbering.\nClick "Continue".'],
    ['Add fields — use the table below', 'Click "Add a field" for each field listed in the table below. For each field, set the name, type, and any options listed.'],
  ]),
  spacer(),
  body('Fields to create on the College table:', { bold: true }),
  spacer(60),
  fieldTable([
    ['name', 'String (255)', 'College full name. Required.'],
    ['code', 'String (20)', 'Short code, e.g. CBIT, MVSR. Required. Set to Unique.'],
    ['email_domain', 'String (100)', 'e.g. cbit.ac.in — used for student verification later'],
    ['website', 'URL', 'College website URL. Optional.'],
    ['status', 'Choice', 'Options: Pending, Verified, Rejected, Suspended. Default: Pending'],
    ['address', 'String (500)', 'Full college address. Optional.'],
    ['verified_on', 'Date/Time', 'Automatically set when status changes to Verified'],
    ['notes', 'String (1000)', 'Internal notes for platform admin. Optional.'],
  ]),
  spacer(),
  stepTable([
    ['Set the Status field choices', 'Click on the "status" field you created. On the right panel, look for "Choices". Add these values exactly:\nLabel: Pending, Value: pending\nLabel: Verified, Value: verified\nLabel: Rejected, Value: rejected\nLabel: Suspended, Value: suspended\nSet Default Value to "pending".'],
    ['Save the table', 'Click "Save" or "Done" in the table editor. ServiceNow will create the table in the database.'],
    ['Verify the table exists', 'In the top navigation bar, type "x_linq_college.list" and press Enter. You should see an empty list view of the College table. If you see it, the table was created successfully.'],
  ]),

  spacer(),
  h2('Step 2 — Add College field to the User record (CRITICAL)', C.m1),
  body('This is the most important step for the whole team. Every portal filter, every ACL, every dashboard depends on knowing which college a user belongs to. Do this immediately after Step 1.'),
  spacer(60),
  stepTable([
    ['Open the sys_user table in Studio', 'In ServiceNow navigation, type "sys_user.list" and press Enter to open the user table. Then go to the top menu: Configure → Table.'],
    ['Add a new field to sys_user', 'In the Table editor for sys_user, click "New" to add a field. This is adding a custom field to the built-in user table.'],
    ['Configure the field', 'Label: College\nName: u_college\nType: Reference\nReference table: x_linq_college (the table you just built)\nClick Update/Save.'],
    ['Verify on the user form', 'Go to User Administration → Users. Open any user record. You should see a "College" field on the form. If you see it, the field was added correctly.'],
    ['NOTIFY THE TEAM', 'Send a message in your team chat: "College table done and college field added to sys_user. Members 2–5 can now start their first steps." This is their green light.'],
  ]),
  spacer(),
  noteBox('If other members are waiting and this step is taking time, tell them. They can continue NowLearning modules while waiting. Do not let anyone try to build portal filters without this field existing — it will not work.', C.warnBg, 'TEAM DEPENDENCY'),

  spacer(),
  h2('Step 3 — Build the Club table', C.m1),
  spacer(60),
  stepTable([
    ['Create a new table in AES', 'In App Engine Studio → Data → Add → Create a table. Name it Club, table name: x_linq_club.'],
    ['Add all fields', 'Add each field from the table below.'],
  ]),
  spacer(),
  fieldTable([
    ['name', 'String (255)', 'Club full name. Required.'],
    ['description', 'String (1000)', 'What the club does. Required.'],
    ['college', 'Reference', 'References x_linq_college. Required. This links every club to a college.'],
    ['category', 'Choice', 'Options: Technical, Cultural, Sports, Social, Academic, Other'],
    ['status', 'Choice', 'Options: Draft, Pending Approval, Active, Suspended, Archived. Default: Draft'],
    ['faculty_coordinator', 'Reference', 'References sys_user. The faculty member who oversees this club.'],
    ['created_by', 'Reference', 'References sys_user. Auto-set to current user on creation.'],
    ['logo_url', 'URL', 'Link to club logo image. Optional.'],
    ['rejection_reason', 'String (500)', 'Filled by College Admin if club is rejected.'],
    ['approved_on', 'Date/Time', 'Auto-set when status changes to Active.'],
  ]),
  spacer(),
  stepTable([
    ['Add the Status field choices', 'Click on status field. Add choices:\nDraft / draft\nPending Approval / pending_approval\nActive / active\nSuspended / suspended\nArchived / archived\nDefault: draft'],
    ['Set the college field as mandatory', 'Click the college reference field. In the field properties, check "Mandatory". A club cannot exist without a college.'],
    ['Save and verify', 'Save the table. Type "x_linq_club.list" in navigation and press Enter. You should see the empty list.'],
  ]),

  spacer(),
  h2('Step 4 — Build the Club Membership table', C.m1),
  body('This table tracks who belongs to which club and what their role is. Do NOT create separate ServiceNow roles per club — that would require thousands of roles. Use this table instead.'),
  spacer(60),
  stepTable([
    ['Create the table', 'AES → Data → Add → Create table. Label: Club Membership, Table: x_linq_club_membership'],
    ['Add all fields', 'Add each field from the table below.'],
  ]),
  spacer(),
  fieldTable([
    ['club', 'Reference', 'References x_linq_club. Required.'],
    ['member', 'Reference', 'References sys_user. Required. The person joining.'],
    ['role', 'Choice', 'Options: President, Vice President, Secretary, Treasurer, Member, Faculty Coordinator'],
    ['status', 'Choice', 'Options: Active, Inactive. Default: Active'],
    ['joined_on', 'Date', 'Date membership started. Default to today.'],
    ['left_on', 'Date', 'Date membership ended. Optional.'],
  ]),
  spacer(),
  noteBox('The "role" field here is a data field (choice), NOT a ServiceNow system role. Having role=President here does not automatically give that user any permissions — that is handled by ACLs in Step 6 which check this table.', C.noteBg, 'IMPORTANT DISTINCTION'),

  spacer(),
  h2('Step 5 — Build the Club Approval workflow in Flow Designer', C.m1),
  body('Flow Designer lets you build automated workflows by clicking and dragging — no code needed. This flow handles the entire club approval process.'),
  spacer(60),
  stepTable([
    ['Open Flow Designer', 'In AES, click "Logic and Automation" in the left panel. Then click "Flow Designer". This opens in a new tab.'],
    ['Create a new flow', 'Click "New" → "Flow". Name it: Club Approval Flow. Application: linq. Click "Submit".'],
    ['Set the trigger', 'Click "Add a trigger". Select "Record" → "Updated". Table: x_linq_club. Condition: Status changes to "pending_approval". Click "Done".'],
    ['Add Action 1 — Ask for approval', 'Click the "+" below the trigger. Select "Action" → search for "Ask for Approval". \nApproval field: Approvers — set to "College Admin of this college". \nFor now, set the approver manually to the college admin test user you created.\nDue Date: 3 days from now.'],
    ['Add condition — Approved branch', 'After the approval action, click "+" → "Flow Logic" → "If". Condition: Approval Status is "Approved".'],
    ['Inside Approved branch — Update record', 'Click "+" inside the Approved branch. Select "Action" → "Update Record". Table: x_linq_club. Record: Trigger record. Set field: Status = active. Set field: approved_on = now.'],
    ['Add notification for Approved', 'Below the update, click "+" → "Action" → "Send Notification". To: Club created_by. Subject: Your club has been approved. Body: Congratulations! Your club [Club Name] has been approved and is now active.'],
    ['Add Rejected branch', 'Below the If block, click "+" → "Flow Logic" → "Else". Inside this branch, add Update Record: Status = draft. Then add Send Notification to club created_by: Your club application was not approved.'],
    ['Activate the flow', 'Click "Activate" in the top right. The flow is now live and will run automatically when a club is submitted.'],
    ['Test the flow', 'Create a test college record and a test club record. Change the club status to "Pending Approval". Check that the approval task gets created. Approve it. Verify the club status changes to Active.'],
  ]),

  spacer(),
  h2('Step 6 — Build Access Control Lists (ACLs)', C.m1),
  body('ACLs control who can read, write, create, and delete records. This is where the role-based security is enforced.'),
  spacer(60),
  noteBox('ACLs are the trickiest part of ServiceNow for beginners. Work slowly. Test each ACL by logging in as a user with that role and checking what they can and cannot see. A wrong ACL can lock everyone out.', C.warnBg, 'GO SLOW'),
  spacer(),
  stepTable([
    ['Navigate to ACL management', 'In ServiceNow navigation bar, type "sys_security_acl.list" and press Enter. This shows all ACLs in the system. Filter by Application = linq to see only your app\'s ACLs.'],
    ['Create ACL: College Admin reads College', 'Click New. \nType: record\nOperation: read\nName: x_linq_college\nRole: x_linq.college_admin\nCondition: javascript: gs.getUser().getRecord().getValue("u_college") == current.sys_id\nThis means: college admins can only read their own college record.'],
    ['Create ACL: College Admin reads Clubs', 'Click New.\nType: record, Operation: read, Name: x_linq_club\nRole: x_linq.college_admin\nCondition: current.college == gs.getUser().getRecord().getValue("u_college")\nThis means: college admins see only clubs belonging to their college.'],
    ['Create ACL: Club Admin writes their Club', 'Click New.\nType: record, Operation: write, Name: x_linq_club\nRole: x_linq.club_admin\nCondition: Check club membership table for current user as club admin of this club.\nScript: var mem = new GlideRecord("x_linq_club_membership"); mem.addQuery("club", current.sys_id); mem.addQuery("member", gs.getUserID()); mem.addQuery("role", "president"); mem.query(); return mem.hasNext();'],
    ['Create ACL: Students read Active clubs', 'Click New.\nType: record, Operation: read, Name: x_linq_club\nRole: x_linq.student\nCondition: current.status == "active" AND current.college == gs.getUser().getRecord().getValue("u_college")'],
    ['Create ACL: Platform Admin has full access', 'Click New.\nType: record, Operation: read, Name: x_linq_college\nRole: x_linq.platform_admin\nNo condition needed — platform admins see everything.'],
    ['Test your ACLs', 'Create a test user with x_linq.student role. Assign them to a college. Log in as that user. Verify: they can see clubs from their college but not from other colleges. They cannot edit any club record.'],
  ]),
  spacer(),
  noteBox('You have completed Member 1\'s module. Notify the team that all foundation tables are ready. Members 2 and 3 can now build their tables using your college and club references.', C.headerBg1, 'MODULE COMPLETE'),
];

// ── MEMBER 2 ──
const member2 = [
  pageBreak(),
  memberBanner(2, 'Event Lifecycle + Approvals', C.m2, C.headerBg2),
  spacer(120),
  body('You are building the heart of the platform — the event system. Clubs create events, colleges approve them, and students see them. You also own all notification setup for the entire app.'),
  body('Estimated time: 2–3 weeks | ServiceNow tools: App Engine Studio, Flow Designer, Notifications, Business Rules'),
  spacer(),
  noteBox('Wait for Member 1 to finish the College table and Club table before starting Step 2. You can start Step 1 (learn the tools) and do NowLearning modules while waiting. Member 1 will notify the team when ready.', C.noteBg, 'DEPENDENCY'),

  spacer(),
  h2('Step 1 — Build the Event table', C.m2),
  spacer(60),
  stepTable([
    ['Open App Engine Studio', 'Log into the shared PDI. Open AES. Confirm you are in the linq app.'],
    ['Create a new table', 'AES → Data → Add → Create table. Label: Event, Table: x_linq_event.'],
    ['Add all fields', 'Add each field from the table below. Pay attention to the Reference fields — they link to other tables.'],
  ]),
  spacer(),
  fieldTable([
    ['title', 'String (255)', 'Event title. Required.'],
    ['description', 'String (2000)', 'Full event description. Required.'],
    ['club', 'Reference', 'References x_linq_club. Which club is running this event. Required.'],
    ['college', 'Reference', 'References x_linq_college. Auto-populated from club.college when saved.'],
    ['venue', 'String (255)', 'Location of the event. Required.'],
    ['event_date', 'Date', 'Date of the event. Required.'],
    ['start_time', 'Time', 'Start time. Required.'],
    ['end_time', 'Time', 'End time. Required.'],
    ['capacity', 'Integer', 'Max number of registrations. Default: 100.'],
    ['scope', 'Choice', 'Options: College Only, Inter-College. Default: College Only.'],
    ['status', 'Choice', 'Options: Draft, Submitted, Approved, Live, Completed, Cancelled. Default: Draft.'],
    ['banner_url', 'URL', 'Link to event banner image. Optional.'],
    ['rejection_reason', 'String (500)', 'Filled by College Admin if rejected.'],
    ['approved_by', 'Reference', 'References sys_user. Auto-set when approved.'],
    ['approved_on', 'Date/Time', 'Auto-set when status → Approved.'],
  ]),
  spacer(),
  stepTable([
    ['Set Status choices', 'Click status field. Add:\nDraft / draft\nSubmitted / submitted\nApproved / approved\nLive / live\nCompleted / completed\nCancelled / cancelled\nDefault: draft'],
    ['Set Scope choices', 'Click scope field. Add:\nCollege Only / college_only\nInter-College / inter_college\nDefault: college_only'],
    ['Save and verify', 'Save the table. Type "x_linq_event.list" in nav bar. You should see an empty list.'],
  ]),

  spacer(),
  h2('Step 2 — Add a Business Rule to auto-populate college', C.m2),
  body('When a Club Admin creates an event, they pick the club. The college should fill in automatically from the club record. This Business Rule does that.'),
  spacer(60),
  stepTable([
    ['Open Business Rules in AES', 'In AES left panel, click "Logic and Automation" → "Business Rules". Click "New".'],
    ['Configure the rule', 'Name: Auto-populate college on Event\nTable: x_linq_event\nWhen: Before Insert and Before Update\nCheck "Run" condition: club field is not empty'],
    ['Write the script', 'In the Script field, enter this code exactly:'],
  ]),
  spacer(60),
  codeBox([
    '(function executeRule(current, previous) {',
    '    if (current.club) {',
    '        var club = new GlideRecord("x_linq_club");',
    '        if (club.get(current.club)) {',
    '            current.college = club.college;',
    '        }',
    '    }',
    '})(current, previous);',
  ]),
  spacer(60),
  stepTable([
    ['Save the Business Rule', 'Click "Submit". The rule is now active.'],
    ['Test it', 'Create a test event record. Select a club. Save the record. The college field should auto-fill with that club\'s college. If it does not, check the table name spelling in the script.'],
  ]),

  spacer(),
  h2('Step 3 — Add the cascade validation Business Rule', C.m2),
  body('This rule prevents events from being created under inactive clubs or unverified colleges.'),
  spacer(60),
  stepTable([
    ['Create a new Business Rule', 'AES → Business Rules → New.\nName: Validate event club and college\nTable: x_linq_event\nWhen: Before Insert'],
    ['Write the validation script', 'Enter this script:'],
  ]),
  spacer(60),
  codeBox([
    '(function executeRule(current, previous) {',
    '    // Check club is active',
    '    var club = new GlideRecord("x_linq_club");',
    '    if (club.get(current.club)) {',
    '        if (club.status != "active") {',
    '            current.setAbortAction(true);',
    '            gs.addErrorMessage("Cannot create event: Club is not active.");',
    '            return;',
    '        }',
    '        // Check college is verified',
    '        var college = new GlideRecord("x_linq_college");',
    '        if (college.get(club.college)) {',
    '            if (college.status != "verified") {',
    '                current.setAbortAction(true);',
    '                gs.addErrorMessage("Cannot create event: College is not verified.");',
    '            }',
    '        }',
    '    }',
    '})(current, previous);',
  ]),
  spacer(60),
  stepTable([
    ['Save the rule', 'Click Submit.'],
    ['Test it', 'Try creating an event under a club whose college status is "Pending". The system should block the save with the error message.'],
  ]),

  spacer(),
  h2('Step 4 — Build the Event Approval Flow in Flow Designer', C.m2),
  spacer(60),
  stepTable([
    ['Open Flow Designer', 'AES → Logic and Automation → Flow Designer → New → Flow.\nName: Event Approval Flow\nApplication: linq'],
    ['Set trigger', 'Trigger: Record Updated. Table: x_linq_event. Condition: Status changes to "submitted".'],
    ['Action 1 — Ask for Approval', 'Add Action → "Ask for Approval".\nApprovers: The college admin for this event\'s college (set manually for now — use the test college admin user you created).\nDue date: 3 days.'],
    ['Approved branch — Update status', 'If Approved: Update Record → Status = approved → approved_by = current user → approved_on = now.'],
    ['Approved branch — Set to Live', 'Add another Update Record step (or combine with above): Status = live.\nNote: in a real workflow you might want approval → approved → then a separate step to go live. For MVP, approve → live directly is fine.'],
    ['Approved branch — Send notification', 'Send notification to event.club.created_by.\nSubject: Your event has been approved!\nBody: [Event Title] has been approved and is now live. Students can register.'],
    ['Rejected branch', 'Else branch: Update Record → Status = draft.\nSend notification to club admin: Event not approved. Reason: [rejection_reason field].'],
    ['Activate and test', 'Activate the flow. Create a test event, set status to Submitted. The approval task should appear for the college admin. Approve it and verify status goes to Live.'],
  ]),

  spacer(),
  h2('Step 5 — Set up all Notifications', C.m2),
  body('ServiceNow has a built-in Notifications engine. You will set up all email notifications for the entire app here — not just events.'),
  spacer(60),
  stepTable([
    ['Open Notifications', 'In the navigation bar type "sysevent_email_action.list" and press Enter. This is the Notifications table. Click New to create each notification below.'],
    ['Notification 1 — Registration confirmed', 'Name: Registration Confirmed\nTable: x_linq_registration\nWhen to send: Record inserted\nTo: current.student\nSubject: You are registered for [event name]\nBody: Hi [student name], your registration for [event title] on [event date] is confirmed. Your QR pass will be available in the Student Portal.'],
    ['Notification 2 — Event reminder', 'This uses a Scheduled Flow (not a standard notification). Create in Flow Designer: Scheduled trigger, runs daily at 8am. Query: find all events where event_date = tomorrow AND status = live. For each event, query registrations. Send email to each registrant. Body: Reminder: [Event Title] is tomorrow at [start_time] in [venue].'],
    ['Notification 3 — Club approved', 'Name: Club Approved\nTable: x_linq_club\nWhen: Status changes to active\nTo: current.created_by\nSubject: Club approved!\nBody: Your club [name] has been approved by the college.'],
    ['Notification 4 — Event cancelled', 'Name: Event Cancelled\nTable: x_linq_event\nWhen: Status changes to cancelled\nTo: Query all registrations for this event, email each student\nSubject: Event cancelled: [title]\nBody: We are sorry to inform you that [event title] has been cancelled.'],
    ['Notification 5 — Attendance verified', 'Name: Attendance Verified\nTable: x_linq_attendance\nWhen: Record inserted\nTo: current.student\nSubject: Attendance marked for [event name]\nBody: Your attendance for [event title] has been recorded.'],
  ]),

  spacer(),
  h2('Step 6 — Build Event ACLs', C.m2),
  spacer(60),
  stepTable([
    ['Navigate to ACLs', 'Type "sys_security_acl.list" in navigation. Filter by linq app.'],
    ['ACL: Club Admin creates events', 'Type: record, Operation: create, Table: x_linq_event\nRole: x_linq.club_admin\nCondition: Club admin must have an active membership record in the event\'s club.'],
    ['ACL: Club Admin edits their events', 'Type: record, Operation: write, Table: x_linq_event\nRole: x_linq.club_admin\nCondition: Same as above — only edit events for clubs where they are a member.'],
    ['ACL: College Admin can approve events', 'Type: field, Operation: write, Table: x_linq_event, Field: status\nRole: x_linq.college_admin\nCondition: event.college == current user\'s college field'],
    ['ACL: College Admin cannot edit content', 'Type: field, Operation: write, Table: x_linq_event, Field: title\nRole: x_linq.college_admin\nCondition: false — college admin can never edit event title.\nRepeat for: description, venue, event_date, capacity.'],
    ['ACL: Students read Live events', 'Type: record, Operation: read, Table: x_linq_event\nRole: x_linq.student\nCondition: current.status == "live" AND (current.scope == "inter_college" OR current.college == user.u_college)'],
    ['Test all ACLs', 'Log in as a student user. Navigate to the event list. You should only see Live events. Try to edit one — it should be blocked.'],
  ]),
  spacer(),
  noteBox('You have completed Member 2\'s module. Notify the team. Member 3 can now build the Registration table and reference the Event table. Member 5 can now also start building the event listing portal widget.', C.headerBg2, 'MODULE COMPLETE'),
];

// ── MEMBER 3 ──
const member3 = [
  pageBreak(),
  memberBanner(3, 'Registration + Dynamic Forms', C.m3, C.headerBg3),
  spacer(120),
  body('You are building the registration system — the most user-facing part of the backend. You also own the dynamic form system which is one of linq\'s key differentiators: clubs can add custom fields without any developer help.'),
  body('Estimated time: 3 weeks | ServiceNow tools: App Engine Studio, Service Portal, Script Includes, Business Rules'),
  spacer(),
  noteBox('You need Member 1\'s x_linq_club and Member 2\'s x_linq_event tables before you can build the Registration table. You CAN start the Form Template table (Step 1) immediately — it only references the event table which you can create a placeholder for.', C.noteBg, 'DEPENDENCY'),

  spacer(),
  h2('Step 1 — Build the Registration Form Template table', C.m3),
  body('This table lets club admins define custom fields for their event registration forms. It is what makes your registration system "dynamic" — different events can ask for completely different information from students.'),
  spacer(60),
  stepTable([
    ['Create the table', 'AES → Data → Add → Create table.\nLabel: Registration Form Template\nTable: x_linq_form_template'],
    ['Add all fields', 'Add each field from the table below.'],
  ]),
  spacer(),
  fieldTable([
    ['event', 'Reference', 'References x_linq_event. Which event this template belongs to. Required.'],
    ['field_label', 'String (100)', 'The question shown to students. e.g. "GitHub profile URL". Required.'],
    ['field_type', 'Choice', 'Options: Text, Textarea, Dropdown, URL, Number, Email. Default: Text'],
    ['field_options', 'String (500)', 'For Dropdown type only — comma-separated options. e.g. CSE,ECE,IT,MECH'],
    ['is_required', 'True/False', 'Is this field mandatory? Default: false'],
    ['placeholder_text', 'String (200)', 'Hint text shown inside the input. e.g. "https://github.com/yourname"'],
    ['sort_order', 'Integer', 'Controls display order. Lower numbers show first. Default: 10'],
  ]),
  spacer(),
  stepTable([
    ['Save and verify', 'Save the table. Type "x_linq_form_template.list" in navigation. Empty list confirms success.'],
    ['Test by creating a sample template', 'Create a test event first (ask Member 2 for a live test event). Then create 2–3 form template records for that event — e.g. "Year of Study" (Dropdown: 1,2,3,4) and "Why do you want to attend?" (Textarea). This tests that the reference works.'],
  ]),

  spacer(),
  h2('Step 2 — Build the Registration table', C.m3),
  spacer(60),
  stepTable([
    ['Create the table', 'AES → Data → Add → Create table.\nLabel: Registration\nTable: x_linq_registration'],
    ['Add all fields', 'Add each field from the table below.'],
  ]),
  spacer(),
  fieldTable([
    ['event', 'Reference', 'References x_linq_event. Required.'],
    ['student', 'Reference', 'References sys_user. The student registering. Required.'],
    ['registration_date', 'Date/Time', 'When they registered. Auto-set to now on creation.'],
    ['qr_token', 'String (100)', 'Unique token used for QR attendance. Auto-generated. Read-only.'],
    ['status', 'Choice', 'Options: Registered, Checked In, Cancelled, Waitlisted. Default: Registered'],
    ['custom_field_data', 'String (4000)', 'Stores dynamic form answers as JSON. e.g. {"year":"3","github":"..."} '],
    ['cancelled_on', 'Date/Time', 'Auto-set when status changes to Cancelled.'],
  ]),
  spacer(),
  stepTable([
    ['Make registration unique per student per event', 'Click on the table settings. Find "Unique keys". Add a unique constraint on: event + student. This prevents a student from registering twice for the same event.'],
    ['Save and verify', 'Save the table. Type "x_linq_registration.list" in navigation.'],
  ]),

  spacer(),
  h2('Step 3 — Build the registration validation Business Rule', C.m3),
  body('This rule checks three things when a student tries to register: (1) the event is Live, (2) if it is Inter-College, the student\'s college must be Verified, (3) the event is not full.'),
  spacer(60),
  stepTable([
    ['Create the Business Rule', 'AES → Business Rules → New.\nName: Validate registration\nTable: x_linq_registration\nWhen: Before Insert'],
    ['Write the script', 'Enter the code below exactly:'],
  ]),
  spacer(60),
  codeBox([
    '(function executeRule(current, previous) {',
    '',
    '    // 1. Check event is Live',
    '    var event = new GlideRecord("x_linq_event");',
    '    if (!event.get(current.event)) {',
    '        current.setAbortAction(true);',
    '        gs.addErrorMessage("Event not found.");',
    '        return;',
    '    }',
    '    if (event.status != "live") {',
    '        current.setAbortAction(true);',
    '        gs.addErrorMessage("This event is not currently open for registration.");',
    '        return;',
    '    }',
    '',
    '    // 2. Check Inter-College restriction',
    '    if (event.scope == "inter_college") {',
    '        var user = gs.getUser().getRecord();',
    '        var college = new GlideRecord("x_linq_college");',
    '        if (college.get(user.u_college)) {',
    '            if (college.status != "verified") {',
    '                current.setAbortAction(true);',
    '                gs.addErrorMessage("Your college is not verified for inter-college events.");',
    '                return;',
    '            }',
    '        }',
    '    }',
    '',
    '    // 3. Check capacity',
    '    var regCount = new GlideAggregate("x_linq_registration");',
    '    regCount.addQuery("event", current.event);',
    '    regCount.addQuery("status", "registered");',
    '    regCount.addAggregate("COUNT");',
    '    regCount.query();',
    '    if (regCount.next()) {',
    '        var count = parseInt(regCount.getAggregate("COUNT"));',
    '        if (count >= parseInt(event.capacity)) {',
    '            current.setAbortAction(true);',
    '            gs.addErrorMessage("This event is full. No more registrations available.");',
    '        }',
    '    }',
    '',
    '})(current, previous);',
  ]),
  spacer(60),
  stepTable([
    ['Save the rule', 'Click Submit.'],
    ['Test it', 'Create a test event with capacity = 1. Register one student. Try to register a second student — it should block with "event is full". Also set an event to Draft and try to register — it should block with "not open".'],
  ]),

  spacer(),
  h2('Step 4 — Build the QR Token generation Script Include', C.m3),
  body('A Script Include is a reusable server-side JavaScript function. You will create one that generates a unique token for each registration. Member 4 will also use this same Script Include for QR validation.'),
  spacer(60),
  stepTable([
    ['Navigate to Script Includes', 'In ServiceNow navigation, type "sys_script_include.list" and press Enter. Click New.'],
    ['Configure the Script Include', 'Name: LinqQRHelper\nApplication: linq\nAccessible from: All application scopes\nActive: checked'],
    ['Write the script', 'Replace the default content with the code below:'],
  ]),
  spacer(60),
  codeBox([
    'var LinqQRHelper = Class.create();',
    'LinqQRHelper.prototype = {',
    '    initialize: function() {},',
    '',
    '    generateToken: function(studentSysId, eventSysId) {',
    '        var timestamp = new GlideDateTime().getNumericValue();',
    '        var rawString = studentSysId + "_" + eventSysId + "_" + timestamp;',
    '        var digest = new GlideDigest();',
    '        return digest.getMD5Base64(rawString);',
    '    },',
    '',
    '    validateToken: function(token) {',
    '        var reg = new GlideRecord("x_linq_registration");',
    '        reg.addQuery("qr_token", token);',
    '        reg.addQuery("status", "registered");',
    '        reg.query();',
    '        if (reg.next()) {',
    '            return {',
    '                valid: true,',
    '                registrationId: reg.sys_id.toString(),',
    '                studentName: reg.student.getDisplayValue(),',
    '                eventName: reg.event.getDisplayValue()',
    '            };',
    '        }',
    '        return { valid: false, message: "Invalid or already used QR code." };',
    '    },',
    '',
    '    type: "LinqQRHelper"',
    '};',
  ]),
  spacer(60),
  stepTable([
    ['Save the Script Include', 'Click Submit.'],
    ['Create Business Rule to auto-generate token on registration', 'AES → Business Rules → New.\nName: Generate QR token on registration\nTable: x_linq_registration\nWhen: Before Insert\nScript:'],
  ]),
  spacer(60),
  codeBox([
    '(function executeRule(current, previous) {',
    '    var helper = new LinqQRHelper();',
    '    current.qr_token = helper.generateToken(',
    '        current.student.toString(),',
    '        current.event.toString()',
    '    );',
    '})(current, previous);',
  ]),
  spacer(60),
  stepTable([
    ['Save and test', 'Create a registration record manually. After saving, check the qr_token field — it should be filled with a long string of letters and numbers. If empty, check the Script Include name spelling.'],
  ]),

  spacer(),
  h2('Step 5 — Build the dynamic registration Service Portal widget', C.m3),
  body('This is the form students fill in to register for an event. It reads the Form Template records you set up and builds the form dynamically.'),
  spacer(60),
  noteBox('Service Portal widgets use two scripts: a Server Script (runs on the server, fetches data) and a Client Controller (runs in the browser, handles UI). Both are written in JavaScript. Do not mix them up.', C.noteBg, 'HOW WIDGETS WORK'),
  spacer(),
  stepTable([
    ['Open Service Portal', 'In ServiceNow navigation, type "sp_widget.list" and press Enter. Click New.'],
    ['Configure the widget', 'Name: linq - Event Registration Form\nID: linq-event-registration\nApplication: linq'],
    ['Write the HTML template', 'In the HTML tab, enter the template below:'],
  ]),
  spacer(60),
  codeBox([
    '<div class="linq-reg-form">',
    '  <h3>{{data.eventTitle}}</h3>',
    '  <p>{{data.eventDate}} | {{data.venue}}</p>',
    '  <hr/>',
    '  <div ng-repeat="field in data.formFields | orderBy:\'sort_order\'">',
    '    <label>{{field.field_label}} <span ng-if="field.is_required" style="color:red">*</span></label>',
    '    <input ng-if="field.field_type==\'text\'" type="text"',
    '           placeholder="{{field.placeholder_text}}"',
    '           ng-model="c.formData[field.field_label]"',
    '           class="form-control"/>',
    '    <textarea ng-if="field.field_type==\'textarea\'"',
    '              placeholder="{{field.placeholder_text}}"',
    '              ng-model="c.formData[field.field_label]"',
    '              class="form-control"></textarea>',
    '    <select ng-if="field.field_type==\'dropdown\'"',
    '            ng-model="c.formData[field.field_label]"',
    '            class="form-control">',
    '      <option ng-repeat="opt in field.options" value="{{opt}}">{{opt}}</option>',
    '    </select>',
    '    <br/>',
    '  </div>',
    '  <button ng-click="c.submitRegistration()" class="btn btn-primary">Register</button>',
    '  <p ng-if="c.message" style="color:green">{{c.message}}</p>',
    '  <p ng-if="c.error" style="color:red">{{c.error}}</p>',
    '</div>',
  ]),
  spacer(60),
  stepTable([
    ['Write the Server Script', 'In the Server Script tab, enter:'],
  ]),
  spacer(60),
  codeBox([
    '(function() {',
    '    var eventId = $sp.getParameter("event_id") || input.event_id;',
    '    if (!eventId) { data.error = "No event specified."; return; }',
    '',
    '    var event = new GlideRecord("x_linq_event");',
    '    if (event.get(eventId)) {',
    '        data.eventTitle = event.title.toString();',
    '        data.eventDate  = event.event_date.toString();',
    '        data.venue      = event.venue.toString();',
    '    }',
    '',
    '    var templates = new GlideRecord("x_linq_form_template");',
    '    templates.addQuery("event", eventId);',
    '    templates.orderBy("sort_order");',
    '    templates.query();',
    '    data.formFields = [];',
    '    while (templates.next()) {',
    '        var field = {',
    '            field_label:    templates.field_label.toString(),',
    '            field_type:     templates.field_type.toString(),',
    '            is_required:    templates.is_required.toString() == "true",',
    '            placeholder_text: templates.placeholder_text.toString(),',
    '            sort_order:     parseInt(templates.sort_order.toString()),',
    '            options:        templates.field_options.toString().split(","),',
    '        };',
    '        data.formFields.push(field);',
    '    }',
    '',
    '    if (input && input.action == "register") {',
    '        var reg = new GlideRecord("x_linq_registration");',
    '        reg.event   = eventId;',
    '        reg.student = gs.getUserID();',
    '        reg.custom_field_data = JSON.stringify(input.formData);',
    '        var result = reg.insert();',
    '        if (result) { data.success = true; }',
    '        else        { data.regError = "Registration failed. You may already be registered."; }',
    '    }',
    '})();',
  ]),
  spacer(60),
  stepTable([
    ['Write the Client Controller', 'In the Client Controller tab, enter:'],
  ]),
  spacer(60),
  codeBox([
    'function($scope, spUtil) {',
    '    var c = this;',
    '    c.formData = {};',
    '    c.submitRegistration = function() {',
    '        c.server.update({ action: "register", formData: c.formData })',
    '            .then(function(response) {',
    '                if (response.data.success) {',
    '                    c.message = "You are registered! Check your email for confirmation.";',
    '                    c.error = "";',
    '                } else {',
    '                    c.error = response.data.regError || "An error occurred.";',
    '                }',
    '            });',
    '    };',
    '}',
  ]),
  spacer(60),
  stepTable([
    ['Save the widget', 'Click Save.'],
    ['Test the widget', 'Open a Service Portal page. Add the widget to a page. Pass an event_id URL parameter. You should see the event details and your custom form fields. Fill the form and click Register — verify a Registration record was created in the database.'],
  ]),
  spacer(),
  noteBox('You have completed Member 3\'s module. Notify the team — especially Member 4, who needs the Registration table and the LinqQRHelper Script Include to build the scanner.', C.headerBg3, 'MODULE COMPLETE'),
];

// ── MEMBER 4 ──
const member4 = [
  pageBreak(),
  memberBanner(4, 'QR Attendance + Scanner', C.m4, C.headerBg4),
  spacer(120),
  body('You are building the most technically advanced module in the app — the QR attendance system. This is what makes linq fundamentally different from self-check-in platforms. Attendance is verified by a trusted club member, not the student themselves.'),
  body('Estimated time: 3 weeks | ServiceNow tools: Service Portal, Script Includes, ACLs, Business Rules'),
  spacer(),
  noteBox('You need Member 3\'s Registration table AND the LinqQRHelper Script Include before building the scanner. The Script Include is your validation engine. Confirm with Member 3 that both exist before starting Step 3.', C.noteBg, 'DEPENDENCY'),

  spacer(),
  h2('Step 1 — Build the Attendance table', C.m4),
  spacer(60),
  stepTable([
    ['Create the table', 'AES → Data → Add → Create table.\nLabel: Attendance\nTable: x_linq_attendance'],
    ['Add all fields', 'Add each field from the table below.'],
  ]),
  spacer(),
  fieldTable([
    ['registration', 'Reference', 'References x_linq_registration. The specific registration being verified. Required.'],
    ['student', 'Reference', 'References sys_user. Auto-populated from registration.student.'],
    ['event', 'Reference', 'References x_linq_event. Auto-populated from registration.event.'],
    ['verified_by', 'Reference', 'References sys_user. The club member who scanned the QR. Auto-set.'],
    ['scan_timestamp', 'Date/Time', 'When the QR was scanned. Auto-set to now.'],
    ['status', 'Choice', 'Options: Attended, Partially Attended, Absent. Default: Attended.'],
    ['location_notes', 'String (200)', 'Optional notes about where/when attendance was taken.'],
  ]),
  spacer(),
  stepTable([
    ['Make attendance unique per registration', 'In table settings, add a Unique Key on the "registration" field. A student cannot be marked as attended twice for the same registration.'],
    ['Save and verify', 'Save the table. Type "x_linq_attendance.list" in navigation.'],
  ]),

  spacer(),
  h2('Step 2 — Build the auto-populate Business Rule for Attendance', C.m4),
  body('When an attendance record is created, it should automatically fill in student, event, verified_by, and timestamp from the registration and current session.'),
  spacer(60),
  stepTable([
    ['Create Business Rule', 'AES → Business Rules → New.\nName: Auto-populate attendance fields\nTable: x_linq_attendance\nWhen: Before Insert'],
    ['Write the script', 'Enter:'],
  ]),
  spacer(60),
  codeBox([
    '(function executeRule(current, previous) {',
    '    if (current.registration) {',
    '        var reg = new GlideRecord("x_linq_registration");',
    '        if (reg.get(current.registration)) {',
    '            current.student   = reg.student;',
    '            current.event     = reg.event;',
    '        }',
    '    }',
    '    current.verified_by    = gs.getUserID();',
    '    current.scan_timestamp = new GlideDateTime();',
    '})(current, previous);',
  ]),
  spacer(60),
  stepTable([
    ['Also update the Registration status', 'Create a second Business Rule:\nName: Update registration on attendance\nTable: x_linq_attendance\nWhen: After Insert\nScript:'],
  ]),
  spacer(60),
  codeBox([
    '(function executeRule(current, previous) {',
    '    var reg = new GlideRecord("x_linq_registration");',
    '    if (reg.get(current.registration)) {',
    '        reg.status = "checked_in";',
    '        reg.update();',
    '    }',
    '})(current, previous);',
  ]),

  spacer(),
  h2('Step 3 — Build the QR display widget (student\'s pass)', C.m4),
  body('This widget shows the student their QR code on the portal. They open this page on their phone and the club member scans it at the event entrance.'),
  spacer(60),
  noteBox('The QR code is rendered client-side using a JavaScript library called qrcode.js. This is much simpler than generating an image on the server. The qr_token string from the database is passed to the library, which draws the QR in a canvas element in the browser.', C.noteBg, 'HOW QR RENDERING WORKS'),
  spacer(),
  stepTable([
    ['Create the widget', 'Go to sp_widget.list. Click New.\nName: linq - My QR Pass\nID: linq-qr-pass\nApplication: linq'],
    ['Add qrcode.js to the CSS/JS Dependencies', 'In the widget editor, find the "Link function" or "Dependencies" section. Add this CDN link: https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js\nThis loads the QR library in the browser.'],
    ['Write the HTML template', 'In the HTML tab, enter:'],
  ]),
  spacer(60),
  codeBox([
    '<div class="linq-qr-pass" style="text-align:center; padding:20px;">',
    '  <div ng-if="data.error" style="color:red">{{data.error}}</div>',
    '  <div ng-if="!data.error">',
    '    <h3>{{data.eventTitle}}</h3>',
    '    <p>{{data.eventDate}} | {{data.venue}}</p>',
    '    <p><strong>{{data.studentName}}</strong></p>',
    '    <div id="qr-code-container" style="margin:20px auto; display:inline-block;"></div>',
    '    <p style="font-size:11px; color:#888;">Show this QR code at the entrance</p>',
    '    <p style="font-size:10px; color:#aaa;">Ref: {{data.qrToken}}</p>',
    '  </div>',
    '</div>',
  ]),
  spacer(60),
  stepTable([
    ['Write the Server Script', 'In the Server Script tab, enter:'],
  ]),
  spacer(60),
  codeBox([
    '(function() {',
    '    var regId = $sp.getParameter("reg_id");',
    '    if (!regId) { data.error = "No registration found."; return; }',
    '',
    '    var reg = new GlideRecord("x_linq_registration");',
    '    if (!reg.get(regId)) { data.error = "Registration not found."; return; }',
    '    if (reg.student != gs.getUserID()) { data.error = "Access denied."; return; }',
    '',
    '    data.qrToken     = reg.qr_token.toString();',
    '    data.studentName = reg.student.getDisplayValue();',
    '',
    '    var event = new GlideRecord("x_linq_event");',
    '    if (event.get(reg.event)) {',
    '        data.eventTitle = event.title.toString();',
    '        data.eventDate  = event.event_date.toString();',
    '        data.venue      = event.venue.toString();',
    '    }',
    '})();',
  ]),
  spacer(60),
  stepTable([
    ['Write the Client Controller', 'In the Client Controller tab, enter:'],
  ]),
  spacer(60),
  codeBox([
    'function($scope, $timeout) {',
    '    var c = this;',
    '    if (c.data.qrToken) {',
    '        $timeout(function() {',
    '            new QRCode(document.getElementById("qr-code-container"), {',
    '                text: c.data.qrToken,',
    '                width: 240,',
    '                height: 240,',
    '                colorDark: "#000000",',
    '                colorLight: "#ffffff",',
    '            });',
    '        }, 200);',
    '    }',
    '}',
  ]),
  spacer(60),
  stepTable([
    ['Save the widget', 'Click Save.'],
    ['Test it', 'Create a test registration. Open the portal page with the QR widget and pass the registration sys_id as reg_id parameter. You should see a QR code image rendered on screen.'],
  ]),

  spacer(),
  h2('Step 4 — Build the QR Scanner portal page', C.m4),
  body('This is the page a club member opens on their phone to scan student QR codes at an event entrance. It uses the device camera to read the QR, then calls the LinqQRHelper Script Include to validate it.'),
  spacer(60),
  stepTable([
    ['Create the scanner widget', 'Go to sp_widget.list. Click New.\nName: linq - QR Scanner\nID: linq-qr-scanner\nApplication: linq'],
    ['Add html5-qrcode library dependency', 'Add CDN link: https://unpkg.com/html5-qrcode@2.3.8/html5-qrcode.min.js\nThis library handles camera access and QR reading.'],
    ['Write the HTML template', 'In the HTML tab, enter:'],
  ]),
  spacer(60),
  codeBox([
    '<div class="linq-scanner" style="max-width:400px; margin:0 auto; padding:16px;">',
    '  <h3>Event Scanner</h3>',
    '  <p>Event: <strong>{{c.eventName || "Select an event first"}}</strong></p>',
    '  <div id="reader" style="width:100%;"></div>',
    '  <button ng-click="c.startScanner()" class="btn btn-primary" ng-if="!c.scanning">',
    '    Start Scanner',
    '  </button>',
    '  <button ng-click="c.stopScanner()" class="btn btn-default" ng-if="c.scanning">',
    '    Stop Scanner',
    '  </button>',
    '  <div ng-if="c.lastResult" style="margin-top:16px; padding:12px;',
    '       border-radius:8px;" ng-class="{\'alert-success\': c.lastResult.valid,',
    '       \'alert-danger\': !c.lastResult.valid}">',
    '    <strong>{{c.lastResult.valid ? "VALID" : "INVALID"}}</strong><br/>',
    '    <span>{{c.lastResult.studentName || c.lastResult.message}}</span>',
    '  </div>',
    '</div>',
  ]),
  spacer(60),
  stepTable([
    ['Write the Server Script', 'In the Server Script tab, enter:'],
  ]),
  spacer(60),
  codeBox([
    '(function() {',
    '    // Check scanner permission: user must have active club membership',
    '    // with President or Secretary role',
    '    var userId = gs.getUserID();',
    '    var mem = new GlideRecord("x_linq_club_membership");',
    '    mem.addQuery("member", userId);',
    '    mem.addQuery("status", "active");',
    '    mem.addQuery("role", "IN", "president,secretary");',
    '    mem.query();',
    '    if (!mem.hasNext()) {',
    '        data.accessDenied = true;',
    '        return;',
    '    }',
    '',
    '    // Handle scan validation',
    '    if (input && input.action == "validate_qr") {',
    '        var helper = new LinqQRHelper();',
    '        var result = helper.validateToken(input.token);',
    '        if (result.valid) {',
    '            // Create attendance record',
    '            var att = new GlideRecord("x_linq_attendance");',
    '            att.registration = result.registrationId;',
    '            att.insert();',
    '            data.scanResult = result;',
    '        } else {',
    '            data.scanResult = result;',
    '        }',
    '    }',
    '})();',
  ]),
  spacer(60),
  stepTable([
    ['Write the Client Controller', 'In the Client Controller tab, enter:'],
  ]),
  spacer(60),
  codeBox([
    'function($scope) {',
    '    var c = this;',
    '    c.scanner = null;',
    '    c.scanning = false;',
    '    c.lastResult = null;',
    '',
    '    c.startScanner = function() {',
    '        c.scanner = new Html5Qrcode("reader");',
    '        c.scanning = true;',
    '        c.scanner.start(',
    '            { facingMode: "environment" },',
    '            { fps: 10, qrbox: { width: 250, height: 250 } },',
    '            function(decodedText) {',
    '                c.stopScanner();',
    '                c.server.update({ action: "validate_qr", token: decodedText })',
    '                    .then(function(resp) {',
    '                        c.lastResult = resp.data.scanResult;',
    '                        $scope.$apply();',
    '                    });',
    '            }',
    '        ).catch(function(err) { console.log(err); });',
    '    };',
    '',
    '    c.stopScanner = function() {',
    '        if (c.scanner) {',
    '            c.scanner.stop();',
    '            c.scanning = false;',
    '        }',
    '    };',
    '}',
  ]),
  spacer(60),
  stepTable([
    ['Save the widget', 'Click Save.'],
    ['Build the Scanner Portal Page', 'Go to sp_page.list → New.\nTitle: QR Scanner\nID: linq-scanner\nAdd the linq-qr-scanner widget to this page.'],
    ['Test the scanner', 'Open the scanner page on a mobile browser. Click "Start Scanner". Allow camera permissions. Point at a QR code generated by the QR pass widget. You should see "VALID" with the student name appear on screen. Check that an Attendance record was created.'],
  ]),

  spacer(),
  h2('Step 5 — Build Attendance ACLs', C.m4),
  spacer(60),
  stepTable([
    ['ACL: Only club members create attendance', 'Type: record, Operation: create, Table: x_linq_attendance\nRole: x_linq.club_member\nCondition: Check that the current user has an active club membership record with role President or Secretary for the event\'s club.'],
    ['ACL: No one edits attendance', 'Type: record, Operation: write, Table: x_linq_attendance\nRole: x_linq.platform_admin only (no condition)\nThis means only platform_admin can ever edit an attendance record after creation — not even the club member who created it.'],
    ['ACL: Students read their own attendance', 'Type: record, Operation: read, Table: x_linq_attendance\nRole: x_linq.student\nCondition: current.student == gs.getUserID()'],
    ['ACL: Club Admins read event attendance', 'Type: record, Operation: read, Table: x_linq_attendance\nRole: x_linq.club_admin\nCondition: The attendance record\'s event belongs to a club where this user is an admin.'],
    ['Test all ACLs', 'Log in as a student. Check that you can see your own attendance records but not others. Log in as a non-club-member and try to access the scanner page — it should show access denied.'],
  ]),
  spacer(),
  noteBox('You have completed Member 4\'s module. Notify the team. Member 5 can now use real attendance data in their dashboards. Schedule an integration test session with Member 3 to do a full QR scan end-to-end.', C.headerBg4, 'MODULE COMPLETE'),
];

// ── MEMBER 5 ──
const member5 = [
  pageBreak(),
  memberBanner(5, 'Dashboards + Student Portal', C.m5, C.headerBg5),
  spacer(120),
  body('You are building everything the end user actually sees. The student portal is the face of linq — this is where students discover events, register, and access their QR passes. You also build the dashboards for every role.'),
  body('Estimated time: 3 weeks | ServiceNow tools: Service Portal, UI Builder, Native Reporting, Homepages'),
  spacer(),
  noteBox('You can start Step 1 (portal setup and homepage structure) immediately after the common setup. Use placeholder data while other modules are being built. Do not wait for all 4 modules to be done before starting.', C.noteBg, 'START EARLY'),

  spacer(),
  h2('Step 1 — Set up the Service Portal', C.m5),
  body('Service Portal is the consumer-facing website in ServiceNow. You will create the linq portal, set its theme, and build the page structure.'),
  spacer(60),
  stepTable([
    ['Open Service Portal Setup', 'In the navigation bar, search for "Service Portal". Click "Service Portal Configuration". This opens the portal management tool.'],
    ['Create a new portal', 'Click "Create a new portal".\nTitle: linq\nURL Suffix: linq\nThis means your portal URL will be: https://yourinstance.service-now.com/linq\nClick Create.'],
    ['Set up the portal theme', 'In the portal editor, click "Themes". Click New.\nName: linq Theme\nColors: Set Primary to a dark navy or your team\'s chosen brand color.\nFont: Leave as default.\nApply the theme to your portal.'],
    ['Create the main navigation menu', 'In the portal editor, click "Menus". Create a menu with these items:\n- Home (link to /linq)\n- Browse Events (link to /linq?id=linq-events)\n- My Registrations (link to /linq?id=linq-my-events)\n- My QR Passes (link to /linq?id=linq-qr-list)'],
    ['Set the portal as the default for students', 'In portal settings, set "Login Page" to the linq portal login. Students who log in will land on the linq portal home.'],
  ]),

  spacer(),
  h2('Step 2 — Build the Event Browse page', C.m5),
  body('This is the page students see when they first open linq — a list of all events they can register for.'),
  spacer(60),
  stepTable([
    ['Create a new portal page', 'In the Service Portal editor, click "Pages". Click New.\nTitle: Browse Events\nID: linq-events'],
    ['Create the Event Listing widget', 'Go to sp_widget.list → New.\nName: linq - Event Listing\nID: linq-event-listing'],
    ['Write the Server Script for the widget', 'In the Server Script tab, enter:'],
  ]),
  spacer(60),
  codeBox([
    '(function() {',
    '    var userCollege = gs.getUser().getRecord().getValue("u_college");',
    '',
    '    var events = new GlideRecord("x_linq_event");',
    '    events.addQuery("status", "live");',
    '    events.addQuery("event_date", ">=", new GlideDate().getLocalDate());',
    '',
    '    // College Only events: only show user\'s college',
    '    // Inter-College events: show to all verified users',
    '    // We get both and filter client-side for simplicity',
    '    events.orderByDesc("event_date");',
    '    events.query();',
    '',
    '    data.events = [];',
    '    while (events.next()) {',
    '        var scope = events.scope.toString();',
    '        if (scope == "inter_college" || events.college == userCollege) {',
    '            data.events.push({',
    '                sys_id:    events.sys_id.toString(),',
    '                title:     events.title.toString(),',
    '                club:      events.club.getDisplayValue(),',
    '                date:      events.event_date.toString(),',
    '                venue:     events.venue.toString(),',
    '                scope:     scope,',
    '                capacity:  events.capacity.toString(),',
    '                banner:    events.banner_url.toString(),',
    '            });',
    '        }',
    '    }',
    '})();',
  ]),
  spacer(60),
  stepTable([
    ['Write the HTML template', 'In the HTML tab, enter:'],
  ]),
  spacer(60),
  codeBox([
    '<div class="linq-event-list">',
    '  <h2>Upcoming Events</h2>',
    '  <div ng-if="data.events.length == 0">',
    '    <p>No upcoming events found.</p>',
    '  </div>',
    '  <div class="row">',
    '    <div class="col-md-4" ng-repeat="event in data.events">',
    '      <div class="panel panel-default">',
    '        <div class="panel-body">',
    '          <span ng-if="event.scope==\'inter_college\'"',
    '                class="label label-info">Inter-College</span>',
    '          <span ng-if="event.scope==\'college_only\'"',
    '                class="label label-default">My College</span>',
    '          <h4>{{event.title}}</h4>',
    '          <p>{{event.club}}</p>',
    '          <p>{{event.date}} | {{event.venue}}</p>',
    '          <a ng-href="?id=linq-register&event_id={{event.sys_id}}"',
    '             class="btn btn-primary btn-sm">Register</a>',
    '        </div>',
    '      </div>',
    '    </div>',
    '  </div>',
    '</div>',
  ]),
  spacer(60),
  stepTable([
    ['Save and add widget to page', 'Save the widget. Go back to the Browse Events page. Add the linq-event-listing widget to the page layout. Save the page.'],
    ['Test it', 'Open your portal URL: yourinstance.service-now.com/linq. You should see event cards. If you see no events, check that test events have status = live and the user has the college field set.'],
  ]),

  spacer(),
  h2('Step 3 — Build the My Events and QR Pass pages', C.m5),
  spacer(60),
  stepTable([
    ['Create My Events page', 'New portal page: Title: My Registrations, ID: linq-my-events'],
    ['Create My Events widget', 'New widget: Name: linq - My Registrations, ID: linq-my-regs\nServer Script:'],
  ]),
  spacer(60),
  codeBox([
    '(function() {',
    '    var userId = gs.getUserID();',
    '    var regs = new GlideRecord("x_linq_registration");',
    '    regs.addQuery("student", userId);',
    '    regs.orderByDesc("sys_created_on");',
    '    regs.query();',
    '    data.registrations = [];',
    '    while (regs.next()) {',
    '        data.registrations.push({',
    '            sys_id:    regs.sys_id.toString(),',
    '            event:     regs.event.getDisplayValue(),',
    '            date:      regs.event.event_date.toString(),',
    '            status:    regs.status.toString(),',
    '            qr_token:  regs.qr_token.toString(),',
    '        });',
    '    }',
    '})();',
  ]),
  spacer(60),
  stepTable([
    ['Write the HTML for My Events', 'Show a table of registrations. For each one, show a "View QR Pass" link that goes to the linq-qr-pass page with the registration sys_id as a URL parameter.'],
    ['Connect to Member 4\'s QR pass widget', 'The "View QR Pass" link should go to: ?id=linq-qr-pass&reg_id={{reg.sys_id}}. This links directly into Member 4\'s widget. Test that clicking the link opens the QR code page.'],
    ['Add cancellation button', 'Add a "Cancel Registration" button. On click, call server with action=cancel. Server Script: find the registration, set status=cancelled, update. Add a check: do not allow cancellation within 24 hours of the event.'],
  ]),

  spacer(),
  h2('Step 4 — Build the Club Admin Dashboard', C.m5),
  body('ServiceNow Homepages are the simplest way to build dashboards. They use native Reports — no custom code needed.'),
  spacer(60),
  stepTable([
    ['Create a Homepage', 'In ServiceNow navigation, type "pa_dashboards.do" and press Enter. Click "New". Name: linq Club Admin Dashboard. Application: linq.'],
    ['Create Report 1 — Upcoming events count', 'Go to Reports → Create → New.\nName: My Upcoming Events\nTable: x_linq_event\nType: List\nFilters: Club is one of [my clubs] AND status = live AND event_date >= today\nGroup by: None\nSave and Add to Dashboard.'],
    ['Create Report 2 — Registrations per event', 'New Report.\nName: Registrations by Event\nTable: x_linq_registration\nType: Bar chart\nGroup by: event\nFilters: event.club is one of [my clubs]\nSave and Add to Dashboard.'],
    ['Create Report 3 — Attendance rate', 'New Report.\nName: Attendance Rate\nTable: x_linq_attendance\nType: Donut\nFilters: event.club is one of [my clubs]\nGroup by: status\nSave and Add to Dashboard.'],
    ['Create Report 4 — Member count', 'New Report.\nName: Club Members\nTable: x_linq_club_membership\nType: Single Score\nFilters: club is one of [my clubs] AND status = active\nSave and Add to Dashboard.'],
    ['Arrange the dashboard layout', 'Drag reports into a 2×2 grid on the dashboard. Put the Registration bar chart as the main wide widget at the top.'],
  ]),

  spacer(),
  h2('Step 5 — Build the College Admin Dashboard', C.m5),
  spacer(60),
  stepTable([
    ['Create College Admin Homepage', 'New dashboard: linq College Admin Dashboard'],
    ['Report: Pending approvals', 'Table: x_linq_club, Filter: status = pending_approval AND college = my college. Type: List. This shows what the college admin needs to act on.'],
    ['Report: Active clubs count', 'Table: x_linq_club, Filter: status = active AND college = my college. Type: Single Score.'],
    ['Report: Events this month', 'Table: x_linq_event, Filter: college = my college AND event_date is this month. Type: Bar chart, Group by: week.'],
    ['Report: Total registrations', 'Table: x_linq_registration, Filter: event.college = my college. Type: Single Score.'],
    ['Report: Attendance trend', 'Table: x_linq_attendance, Filter: event.college = my college. Type: Line chart, Group by: week.'],
  ]),

  spacer(),
  h2('Step 6 — Build export reports', C.m5),
  body('Club Admins need to download attendance and registration lists. ServiceNow Reporting handles this natively.'),
  spacer(60),
  stepTable([
    ['Create Registration export report', 'New Report.\nName: Event Registration List\nTable: x_linq_registration\nType: Table (list view)\nColumns: student name, email, registration date, status, custom_field_data\nFilter: event (prompt — user picks)\nSave.\nThis report can be exported to CSV or Excel using the Export button in the report viewer.'],
    ['Create Attendance export report', 'New Report.\nName: Event Attendance Sheet\nTable: x_linq_attendance\nType: Table\nColumns: student name, scan_timestamp, verified_by, status\nFilter: event (prompt)\nSave.'],
    ['Make reports accessible to Club Admins', 'Go to each report\'s properties. Set "Visible to" to the club admin role. Club Admins will see these in their Reports section.'],
    ['Test exports', 'Run the Registration List report for a test event. Click the Export button. Select CSV. Verify the file downloads with the correct data.'],
  ]),
  spacer(),
  noteBox('You have completed Member 5\'s module. Notify the team that the portal and dashboards are ready. Schedule the full integration testing session with all members together.', C.headerBg5, 'MODULE COMPLETE'),
];

// ── INTEGRATION ──
const integration = [
  pageBreak(),
  h1('Part 6 — Integration and Testing (All Members, Weeks 10–11)'),
  body('You have all finished your individual modules. Now you bring them together and test the full end-to-end system. Run every flow below in order. Document every bug you find — bugs during integration are completely normal and expected.'),
  spacer(),
  noteBox('Assign one person to be the "tester" and one to be the "debugger" for each flow. The tester follows the steps exactly. The debugger watches the ServiceNow backend (system logs, record changes) to see what is happening.', C.noteBg, 'HOW TO TEST'),
  spacer(),

  h2('Integration Flow A — College onboarding'),
  stepTable([
    ['Platform Admin creates college', 'Log in as platform_admin test user. Create a new College record: name, code, email domain. Set status = Pending. Save.'],
    ['Platform Admin verifies college', 'Open the college record. Change status to Verified. Save. Expected: College status = Verified.'],
    ['Assign college to College Admin user', 'Go to User Administration. Open the College Admin test user. Set the "College" field to the college you just created. Save.'],
    ['Verify College Admin sees the college', 'Log out. Log in as the College Admin user. Navigate to x_linq_college.list. You should see exactly one record — your college. You should NOT see any other colleges.'],
  ]),

  spacer(),
  h2('Integration Flow B — Club creation and approval'),
  stepTable([
    ['Club Admin creates a club', 'Log in as a Club Admin test user (who has the u_college field set). Create a new Club record. Select the College. Set status to Draft. Save.'],
    ['Club Admin submits for approval', 'Change club status to Pending Approval. Save. Expected: College Admin receives a notification email. An approval task is created in Flow Designer.'],
    ['College Admin approves', 'Log in as College Admin. Find the approval task (go to My Approvals or the club record). Click Approve. Expected: Club status changes to Active. Club Admin receives approval notification.'],
    ['Verify', 'Check x_linq_club.list. Club should show status = Active with an approved_on date.'],
  ]),

  spacer(),
  h2('Integration Flow C — Event creation and approval'),
  stepTable([
    ['Club Admin creates event', 'Log in as Club Admin. Create a new Event record under the Active club. Fill all required fields. Status = Draft. Save. Expected: College field auto-populates.'],
    ['Club Admin submits event', 'Change status to Submitted. Save. Expected: College Admin receives notification. Approval task created.'],
    ['College Admin approves event', 'Log in as College Admin. Approve the event. Expected: Event status → Live. Club Admin notified.'],
    ['Verify student can see it', 'Log in as student (with matching college). Open portal. Go to Browse Events. You should see the event card.'],
  ]),

  spacer(),
  h2('Integration Flow D — Student registration'),
  stepTable([
    ['Student registers', 'As student user, click Register on the event card. The dynamic registration form should appear. Fill in any custom fields. Click Register. Expected: Registration record created. QR token generated. Confirmation email sent.'],
    ['Student views QR pass', 'Go to My Registrations. Click "View QR Pass". Expected: QR code renders in the browser. Token visible below.'],
    ['Verify registration record', 'Log in as Club Admin. Go to x_linq_registration.list. Filter by your event. You should see the student\'s registration with status = Registered and a non-empty qr_token.'],
  ]),

  spacer(),
  h2('Integration Flow E — QR attendance scan'),
  stepTable([
    ['Club member opens scanner', 'Log in as a user who has an active club_membership record with role = President. Open the scanner page on a mobile browser. Expected: Scanner loads. Start Scanner button visible.'],
    ['Scan the student QR', 'Click Start Scanner. Allow camera access. Hold up the QR code from Flow D step 2. Expected: Camera reads the QR. Server validates token. Attendance record created. "VALID" message shows on screen with student name.'],
    ['Verify attendance record', 'Go to x_linq_attendance.list. You should see a record with the student, event, verified_by (the club member), and scan_timestamp. Registration status should now be Checked In.'],
    ['Test invalid QR', 'Type a random string into the scanner manually (or scan a non-linq QR code). Expected: "INVALID" error message. No attendance record created.'],
    ['Test duplicate scan', 'Scan the same QR code a second time. Expected: Blocked by the unique constraint on the attendance table. Error shown.'],
  ]),

  spacer(),
  h2('Common bugs during integration'),
  spacer(60),
  fieldTable([
    ['Student sees no events', 'Check if u_college is set on the student\'s user record. Check if event status is actually "live". Check the Event ACL condition.'],
    ['Approval task not created', 'Check if the Flow Designer flow is activated. Check the trigger condition — status must change to exactly "pending_approval" (check case sensitivity).'],
    ['QR token is empty', 'Check if the LinqQRHelper Script Include name matches exactly what the Business Rule calls. Check if the Business Rule is set to "Before Insert".'],
    ['Scanner shows access denied', 'Check if the logged-in user has an x_linq_club_membership record with role = president or secretary AND status = active.'],
    ['Attendance record not created', 'Check if the QR token in the database exactly matches what was scanned. Check the LinqQRHelper validateToken function — print gs.log() output to debug.'],
    ['Dashboard shows no data', 'Make sure test records were created after setting up all tables. Dashboards only show data that exists. Create 5–10 test registrations to see the charts populate.'],
  ]),

  spacer(),
  h2('Week 12 — Portfolio preparation'),
  spacer(60),
  stepTable([
    ['Load test data', 'Create at least: 2 colleges, 4 clubs, 8 events, 30 registrations, 20 attendance records. This makes dashboards look meaningful in demos.'],
    ['Record a demo video', 'Record a 10-minute walkthrough showing all 5 integration flows above. Use screen recording software. This is the most important portfolio asset.'],
    ['Each member writes their contribution summary', 'One page: what you built, which ServiceNow components you used (list them: App Engine Studio, Flow Designer, ACLs, Script Includes, etc.), one technical challenge you solved and how. Add this to your resume and LinkedIn.'],
    ['Push application to update set', 'In ServiceNow, go to System Update Sets. Capture all your app changes in a single update set. Export it as XML. This is how you share or back up a ServiceNow app.'],
    ['Document what you would build next', 'Write a short list of what Phase 2 would include: co-hosted events, payment integration, alumni features. This shows interviewers that you understand product thinking, not just implementation.'],
  ]),
];

// ─── ASSEMBLE DOCUMENT ─────────────────────────────────────────────────────

const doc = new Document({
  numbering: {
    config: [
      {
        reference: 'bullets',
        levels: [{ level: 0, format: LevelFormat.BULLET, text: '\u2022', alignment: AlignmentType.LEFT,
          style: { paragraph: { indent: { left: 720, hanging: 360 } } } }]
      },
      {
        reference: 'numbers',
        levels: [{ level: 0, format: LevelFormat.DECIMAL, text: '%1.', alignment: AlignmentType.LEFT,
          style: { paragraph: { indent: { left: 720, hanging: 360 } } } }]
      },
    ]
  },
  styles: {
    default: {
      document: { run: { font: 'Arial', size: 22 } }
    },
    paragraphStyles: [
      {
        id: 'Heading1', name: 'Heading 1', basedOn: 'Normal', next: 'Normal', quickFormat: true,
        run: { size: 36, bold: true, font: 'Arial' },
        paragraph: { spacing: { before: 320, after: 160 }, outlineLevel: 0 }
      },
      {
        id: 'Heading2', name: 'Heading 2', basedOn: 'Normal', next: 'Normal', quickFormat: true,
        run: { size: 28, bold: true, font: 'Arial' },
        paragraph: { spacing: { before: 240, after: 120 }, outlineLevel: 1 }
      },
    ]
  },
  sections: [{
    properties: {
      page: {
        size: { width: 12240, height: 15840 },
        margin: { top: 1440, right: 1440, bottom: 1440, left: 1440 }
      }
    },
    children: [
      ...coverPage,
      ...commonSetup,
      ...member1,
      ...member2,
      ...member3,
      ...member4,
      ...member5,
      ...integration,
    ]
  }]
});

Packer.toBuffer(doc).then(buffer => {
  fs.writeFileSync('/home/claude/linq_implementation_guide.docx', buffer);
  console.log('Done');
}).catch(err => {
  console.error(err);
  process.exit(1);
});
