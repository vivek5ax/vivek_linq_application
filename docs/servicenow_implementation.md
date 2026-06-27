# linq

## College Club Event Platform on ServiceNow

### Team Implementation Guide

Step-by-step build instructions for all 5 team members

| Member | Role |
|---|---|
| Member 1 | College + Club Governance |
| Member 2 | Event Lifecycle + Approvals |
| Member 3 | Registration + Dynamic Forms |
| Member 4 | QR Attendance + Scanner |
| Member 5 | Dashboards + Student Portal |

**Platform:** ServiceNow PDI | **Scope:** Portfolio Project | **Team Size:** 5


---

# Part 0 — Common Setup (All 5 Members, Week 1)

Every member must complete Part 0 before starting their individual section. Do not skip any step here — the rest of the build depends on this foundation being in place.


> **TIP:** Complete every step in this section together as a team, ideally in a single 2–3 hour session. It is much easier to troubleshoot PDI setup issues when the whole team is present.


## Step 1 — Create your ServiceNow PDI

A Personal Developer Instance (PDI) is a free ServiceNow environment for learning and building. Each member needs one for their own learning, but your actual app will be built in ONE shared instance (Member 1's).


1. **Go to developer.servicenow.com**
   Open a browser and go to developer.servicenow.com. Click "Sign Up" in the top-right corner.
2. **Create your account**
   Fill in your name, email address, and create a password. Use your personal email — you will use this login frequently.
3. **Verify your email**
   Check your inbox for a verification email from ServiceNow. Click the link to confirm your account.
4. **Log in and request an instance**
   After logging in, click "Request Instance" on the dashboard. Choose the latest available release (e.g. Washington or Vancouver). Wait 10–30 minutes for provisioning.
5. **Save your instance URL**
   Once provisioned, you will see a URL like https://devXXXXXX.service-now.com. Save this URL and your admin credentials in a shared team document — you will need them every session.
6. **Log in to your instance**
   Go to your instance URL and log in with username "admin" and your PDI password. You should see the ServiceNow home screen.


> **IMPORTANT:** PDIs go into hibernation after a period of inactivity. If your instance shows as "asleep" when you return, go to developer.servicenow.com and click "Wake Instance". It takes about 5 minutes to come back online.


## Step 2 — Complete the beginner learning path

Before building anything, every member should spend 2–3 days going through these free resources on NowLearning. This is not optional — you will not understand what you are building without it.


1. **Go to nowlearning.servicenow.com**
   Create a free account using the same email as your PDI. The learning platform is completely free.
2. **Complete "ServiceNow Basics"**
   Search for "ServiceNow Basics" and complete the module. This covers: navigation, tables, records, forms, and lists. Takes about 2 hours.
3. **Complete "App Engine Studio Basics"**
   Search for "App Engine Studio" and complete the intro module. This is the tool you will use to build all tables, flows, and pages. Takes about 1–2 hours.
4. **Complete "Flow Designer Basics"**
   Search for "Flow Designer" and complete the intro. This covers building automated workflows without code. Takes about 1 hour.
5. **Watch the Service Portal intro video**
   Search for "Service Portal" on NowLearning and watch the overview video (30 min). Members 3, 4, and 5 should also complete the full Service Portal module.


## Step 3 — Create the scoped application (Member 1 does this, others watch)

Member 1 creates the application in their PDI. All other members will log into the same PDI and work inside this app. This is done once by Member 1.


1. **Open App Engine Studio**
   In the ServiceNow navigation bar (top left), click the grid icon. Search for "App Engine Studio". Click it to open the AES home page.
2. **Click "Create app"**
   On the App Engine Studio home screen, click the blue "Create app" button.
3. **Fill in app details**
   App name: linq
Scope: x_linq
Description: College club event management platform
Click "Continue".
4. **Set roles option**
   On the next screen, select "Create roles". ServiceNow will ask if you want default roles — click "Continue" for now. You will add the specific roles in Step 4.
5. **Click "Go to app home"**
   AES will create the app and take you to the app home page. You should see "linq" in the top navigation. This is your workspace for the rest of the project.
6. **Share instance access**
   Go to User Administration → Users. Create user accounts for each of the other 4 members with admin role so they can log into the same PDI and work on the app.


## Step 4 — Create all 5 roles (whole team does this together)

Roles control what each type of user can see and do. Create all 5 roles now, before anyone starts building their module. This takes about 15 minutes.


1. **Open the linq app in AES**
   Make sure you are inside the linq app in App Engine Studio. You should see "linq" in the app header at the top.
2. **Navigate to Roles**
   In the left panel of AES, look for the "Security" section. Click "Roles". You will see an empty list.
3. **Create role 1: platform_admin**
   Click "Add". Name: x_linq.platform_admin. Description: Full platform access. Click "Save".
4. **Create role 2: college_admin**
   Click "Add" again. Name: x_linq.college_admin. Description: Manage college, approve clubs and events. Click "Save".
5. **Create role 3: club_admin**
   Click "Add". Name: x_linq.club_admin. Description: Manage club, create events. Click "Save".
6. **Create role 4: club_member**
   Click "Add". Name: x_linq.club_member. Description: Club operational member, can scan attendance. Click "Save".
7. **Create role 5: student**
   Click "Add". Name: x_linq.student. Description: Browse events, register, view QR. Click "Save".
8. **Verify all 5 roles exist**
   Your Roles list should now show all 5 roles. Take a screenshot and share with the team so everyone can confirm.


## Step 5 — Set up your team coordination system

With no fixed deadline, it is easy to lose track of progress. Set this up on Day 1.


1. **Create a shared progress tracker**
   Create a Google Sheet or Notion page with columns: Member, Current Step, Blockers, Last Updated. Everyone updates this daily.
2. **Create a team chat group**
   WhatsApp or Discord — wherever your team communicates. Name it "linq build". This is where you post blockers, screenshots of progress, and questions.
3. **Agree on a check-in schedule**
   Decide on a fixed time (e.g. every evening at 8pm) for a 15-minute call or voice note update. Consistency matters more than duration.
4. **Document the shared PDI credentials**
   Store the shared instance URL, admin username, and password somewhere all 5 members can access. Google Keep or a shared notes app works fine.


> **WHAT NEXT:** After completing Part 0, Member 1 should start their module immediately. All other members can continue NowLearning while Member 1 builds the College table. The college field on the user record must exist before Members 2–5 can build anything meaningful.


---


---
# MEMBER 1: College + Club Governance
---


You are building the foundation layer. Every other module in the app depends on what you create here. Finish your tables and the college field on sys_user before anyone else starts their individual modules.

Estimated time: 2–3 weeks | ServiceNow tools: App Engine Studio, Flow Designer, ACLs, Business Rules


> **ORDER MATTERS:** Build in the exact order shown. Do not skip ahead. Steps 1–3 are blockers for the whole team — complete them first and notify everyone when done.


## Step 1 — Build the College table

The College table is the root of the entire app. Every club, event, and student traces back to a college record.


1. **Open App Engine Studio and go to your app**
   Log into the shared PDI. Open App Engine Studio. Make sure you can see "linq" in the app header. If not, click the app selector and choose linq.
2. **Create a new table**
   In the left panel, click "Data". Then click "Add" → "Create a table". This opens the table creation wizard.
3. **Name the table**
   Table label: College
Table name will auto-fill as: x_linq_college
Check "Auto number" to OFF — we do not need auto-numbering.
Click "Continue".
4. **Add fields — use the table below**
   Click "Add a field" for each field listed in the table below. For each field, set the name, type, and any options listed.


Fields to create on the College table:


| Field Name | Type | Notes |
|---|---|---|
| `name` | String (255) | College full name. Required. |
| `code` | String (20) | Short code, e.g. CBIT, MVSR. Required. Set to Unique. |
| `email_domain` | String (100) | e.g. cbit.ac.in — used for student verification later |
| `website` | URL | College website URL. Optional. |
| `status` | Choice | Options: Pending, Verified, Rejected, Suspended. Default: Pending |
| `address` | String (500) | Full college address. Optional. |
| `verified_on` | Date/Time | Automatically set when status changes to Verified |
| `notes` | String (1000) | Internal notes for platform admin. Optional. |


1. **Set the Status field choices**
   Click on the "status" field you created. On the right panel, look for "Choices". Add these values exactly:
Label: Pending, Value: pending
Label: Verified, Value: verified
Label: Rejected, Value: rejected
Label: Suspended, Value: suspended
Set Default Value to "pending".
2. **Save the table**
   Click "Save" or "Done" in the table editor. ServiceNow will create the table in the database.
3. **Verify the table exists**
   In the top navigation bar, type "x_linq_college.list" and press Enter. You should see an empty list view of the College table. If you see it, the table was created successfully.


## Step 2 — Add College field to the User record (CRITICAL)

This is the most important step for the whole team. Every portal filter, every ACL, every dashboard depends on knowing which college a user belongs to. Do this immediately after Step 1.


1. **Open the sys_user table in Studio**
   In ServiceNow navigation, type "sys_user.list" and press Enter to open the user table. Then go to the top menu: Configure → Table.
2. **Add a new field to sys_user**
   In the Table editor for sys_user, click "New" to add a field. This is adding a custom field to the built-in user table.
3. **Configure the field**
   Label: College
Name: u_college
Type: Reference
Reference table: x_linq_college (the table you just built)
Click Update/Save.
4. **Verify on the user form**
   Go to User Administration → Users. Open any user record. You should see a "College" field on the form. If you see it, the field was added correctly.
5. **NOTIFY THE TEAM**
   Send a message in your team chat: "College table done and college field added to sys_user. Members 2–5 can now start their first steps." This is their green light.


> **TEAM DEPENDENCY:** If other members are waiting and this step is taking time, tell them. They can continue NowLearning modules while waiting. Do not let anyone try to build portal filters without this field existing — it will not work.


## Step 3 — Build the Club table


1. **Create a new table in AES**
   In App Engine Studio → Data → Add → Create a table. Name it Club, table name: x_linq_club.
2. **Add all fields**
   Add each field from the table below.


| Field Name | Type | Notes |
|---|---|---|
| `name` | String (255) | Club full name. Required. |
| `description` | String (1000) | What the club does. Required. |
| `college` | Reference | References x_linq_college. Required. This links every club to a college. |
| `category` | Choice | Options: Technical, Cultural, Sports, Social, Academic, Other |
| `status` | Choice | Options: Draft, Pending Approval, Active, Suspended, Archived. Default: Draft |
| `faculty_coordinator` | Reference | References sys_user. The faculty member who oversees this club. |
| `created_by` | Reference | References sys_user. Auto-set to current user on creation. |
| `logo_url` | URL | Link to club logo image. Optional. |
| `rejection_reason` | String (500) | Filled by College Admin if club is rejected. |
| `approved_on` | Date/Time | Auto-set when status changes to Active. |


1. **Add the Status field choices**
   Click on status field. Add choices:
Draft / draft
Pending Approval / pending_approval
Active / active
Suspended / suspended
Archived / archived
Default: draft
2. **Set the college field as mandatory**
   Click the college reference field. In the field properties, check "Mandatory". A club cannot exist without a college.
3. **Save and verify**
   Save the table. Type "x_linq_club.list" in navigation and press Enter. You should see the empty list.


## Step 4 — Build the Club Membership table

This table tracks who belongs to which club and what their role is. Do NOT create separate ServiceNow roles per club — that would require thousands of roles. Use this table instead.


1. **Create the table**
   AES → Data → Add → Create table. Label: Club Membership, Table: x_linq_club_membership
2. **Add all fields**
   Add each field from the table below.


| Field Name | Type | Notes |
|---|---|---|
| `club` | Reference | References x_linq_club. Required. |
| `member` | Reference | References sys_user. Required. The person joining. |
| `role` | Choice | Options: President, Vice President, Secretary, Treasurer, Member, Faculty Coordinator |
| `status` | Choice | Options: Active, Inactive. Default: Active |
| `joined_on` | Date | Date membership started. Default to today. |
| `left_on` | Date | Date membership ended. Optional. |


> **IMPORTANT DISTINCTION:** The "role" field here is a data field (choice), NOT a ServiceNow system role. Having role=President here does not automatically give that user any permissions — that is handled by ACLs in Step 6 which check this table.


## Step 5 — Build the Club Approval workflow in Flow Designer

Flow Designer lets you build automated workflows by clicking and dragging — no code needed. This flow handles the entire club approval process.


1. **Open Flow Designer**
   In AES, click "Logic and Automation" in the left panel. Then click "Flow Designer". This opens in a new tab.
2. **Create a new flow**
   Click "New" → "Flow". Name it: Club Approval Flow. Application: linq. Click "Submit".
3. **Set the trigger**
   Click "Add a trigger". Select "Record" → "Updated". Table: x_linq_club. Condition: Status changes to "pending_approval". Click "Done".
4. **Add Action 1 — Ask for approval**
   Click the "+" below the trigger. Select "Action" → search for "Ask for Approval". 
Approval field: Approvers — set to "College Admin of this college". 
For now, set the approver manually to the college admin test user you created.
Due Date: 3 days from now.
5. **Add condition — Approved branch**
   After the approval action, click "+" → "Flow Logic" → "If". Condition: Approval Status is "Approved".
6. **Inside Approved branch — Update record**
   Click "+" inside the Approved branch. Select "Action" → "Update Record". Table: x_linq_club. Record: Trigger record. Set field: Status = active. Set field: approved_on = now.
7. **Add notification for Approved**
   Below the update, click "+" → "Action" → "Send Notification". To: Club created_by. Subject: Your club has been approved. Body: Congratulations! Your club [Club Name] has been approved and is now active.
8. **Add Rejected branch**
   Below the If block, click "+" → "Flow Logic" → "Else". Inside this branch, add Update Record: Status = draft. Then add Send Notification to club created_by: Your club application was not approved.
9. **Activate the flow**
   Click "Activate" in the top right. The flow is now live and will run automatically when a club is submitted.
10. **Test the flow**
   Create a test college record and a test club record. Change the club status to "Pending Approval". Check that the approval task gets created. Approve it. Verify the club status changes to Active.


## Step 6 — Build Access Control Lists (ACLs)

ACLs control who can read, write, create, and delete records. This is where the role-based security is enforced.


> **GO SLOW:** ACLs are the trickiest part of ServiceNow for beginners. Work slowly. Test each ACL by logging in as a user with that role and checking what they can and cannot see. A wrong ACL can lock everyone out.


1. **Navigate to ACL management**
   In ServiceNow navigation bar, type "sys_security_acl.list" and press Enter. This shows all ACLs in the system. Filter by Application = linq to see only your app's ACLs.
2. **Create ACL: College Admin reads College**
   Click New. 
Type: record
Operation: read
Name: x_linq_college
Role: x_linq.college_admin
Condition: javascript: gs.getUser().getRecord().getValue("u_college") == current.sys_id
This means: college admins can only read their own college record.
3. **Create ACL: College Admin reads Clubs**
   Click New.
Type: record, Operation: read, Name: x_linq_club
Role: x_linq.college_admin
Condition: current.college == gs.getUser().getRecord().getValue("u_college")
This means: college admins see only clubs belonging to their college.
4. **Create ACL: Club Admin writes their Club**
   Click New.
Type: record, Operation: write, Name: x_linq_club
Role: x_linq.club_admin
Condition: Check club membership table for current user as club admin of this club.
Script: var mem = new GlideRecord("x_linq_club_membership"); mem.addQuery("club", current.sys_id); mem.addQuery("member", gs.getUserID()); mem.addQuery("role", "president"); mem.query(); return mem.hasNext();
5. **Create ACL: Students read Active clubs**
   Click New.
Type: record, Operation: read, Name: x_linq_club
Role: x_linq.student
Condition: current.status == "active" AND current.college == gs.getUser().getRecord().getValue("u_college")
6. **Create ACL: Platform Admin has full access**
   Click New.
Type: record, Operation: read, Name: x_linq_college
Role: x_linq.platform_admin
No condition needed — platform admins see everything.
7. **Test your ACLs**
   Create a test user with x_linq.student role. Assign them to a college. Log in as that user. Verify: they can see clubs from their college but not from other colleges. They cannot edit any club record.


> **MODULE COMPLETE:** You have completed Member 1's module. Notify the team that all foundation tables are ready. Members 2 and 3 can now build their tables using your college and club references.


---


---
# MEMBER 2: Event Lifecycle + Approvals
---


You are building the heart of the platform — the event system. Clubs create events, colleges approve them, and students see them. You also own all notification setup for the entire app.

Estimated time: 2–3 weeks | ServiceNow tools: App Engine Studio, Flow Designer, Notifications, Business Rules


> **DEPENDENCY:** Wait for Member 1 to finish the College table and Club table before starting Step 2. You can start Step 1 (learn the tools) and do NowLearning modules while waiting. Member 1 will notify the team when ready.


## Step 1 — Build the Event table


1. **Open App Engine Studio**
   Log into the shared PDI. Open AES. Confirm you are in the linq app.
2. **Create a new table**
   AES → Data → Add → Create table. Label: Event, Table: x_linq_event.
3. **Add all fields**
   Add each field from the table below. Pay attention to the Reference fields — they link to other tables.


| Field Name | Type | Notes |
|---|---|---|
| `title` | String (255) | Event title. Required. |
| `description` | String (2000) | Full event description. Required. |
| `club` | Reference | References x_linq_club. Which club is running this event. Required. |
| `college` | Reference | References x_linq_college. Auto-populated from club.college when saved. |
| `venue` | String (255) | Location of the event. Required. |
| `event_date` | Date | Date of the event. Required. |
| `start_time` | Time | Start time. Required. |
| `end_time` | Time | End time. Required. |
| `capacity` | Integer | Max number of registrations. Default: 100. |
| `scope` | Choice | Options: College Only, Inter-College. Default: College Only. |
| `status` | Choice | Options: Draft, Submitted, Approved, Live, Completed, Cancelled. Default: Draft. |
| `banner_url` | URL | Link to event banner image. Optional. |
| `rejection_reason` | String (500) | Filled by College Admin if rejected. |
| `approved_by` | Reference | References sys_user. Auto-set when approved. |
| `approved_on` | Date/Time | Auto-set when status → Approved. |


1. **Set Status choices**
   Click status field. Add:
Draft / draft
Submitted / submitted
Approved / approved
Live / live
Completed / completed
Cancelled / cancelled
Default: draft
2. **Set Scope choices**
   Click scope field. Add:
College Only / college_only
Inter-College / inter_college
Default: college_only
3. **Save and verify**
   Save the table. Type "x_linq_event.list" in nav bar. You should see an empty list.


## Step 2 — Add a Business Rule to auto-populate college

When a Club Admin creates an event, they pick the club. The college should fill in automatically from the club record. This Business Rule does that.


1. **Open Business Rules in AES**
   In AES left panel, click "Logic and Automation" → "Business Rules". Click "New".
2. **Configure the rule**
   Name: Auto-populate college on Event
Table: x_linq_event
When: Before Insert and Before Update
Check "Run" condition: club field is not empty
3. **Write the script**
   In the Script field, enter this code exactly:


```
(function executeRule(current, previous) {
    if (current.club) {
        var club = new GlideRecord("x_linq_club");
        if (club.get(current.club)) {
            current.college = club.college;
        }
    }
})(current, previous);
```


1. **Save the Business Rule**
   Click "Submit". The rule is now active.
2. **Test it**
   Create a test event record. Select a club. Save the record. The college field should auto-fill with that club's college. If it does not, check the table name spelling in the script.


## Step 3 — Add the cascade validation Business Rule

This rule prevents events from being created under inactive clubs or unverified colleges.


1. **Create a new Business Rule**
   AES → Business Rules → New.
Name: Validate event club and college
Table: x_linq_event
When: Before Insert
2. **Write the validation script**
   Enter this script:


```
(function executeRule(current, previous) {
    // Check club is active
    var club = new GlideRecord("x_linq_club");
    if (club.get(current.club)) {
        if (club.status != "active") {
            current.setAbortAction(true);
            gs.addErrorMessage("Cannot create event: Club is not active.");
            return;
        }
        // Check college is verified
        var college = new GlideRecord("x_linq_college");
        if (college.get(club.college)) {
            if (college.status != "verified") {
                current.setAbortAction(true);
                gs.addErrorMessage("Cannot create event: College is not verified.");
            }
        }
    }
})(current, previous);
```


1. **Save the rule**
   Click Submit.
2. **Test it**
   Try creating an event under a club whose college status is "Pending". The system should block the save with the error message.


## Step 4 — Build the Event Approval Flow in Flow Designer


1. **Open Flow Designer**
   AES → Logic and Automation → Flow Designer → New → Flow.
Name: Event Approval Flow
Application: linq
2. **Set trigger**
   Trigger: Record Updated. Table: x_linq_event. Condition: Status changes to "submitted".
3. **Action 1 — Ask for Approval**
   Add Action → "Ask for Approval".
Approvers: The college admin for this event's college (set manually for now — use the test college admin user you created).
Due date: 3 days.
4. **Approved branch — Update status**
   If Approved: Update Record → Status = approved → approved_by = current user → approved_on = now.
5. **Approved branch — Set to Live**
   Add another Update Record step (or combine with above): Status = live.
Note: in a real workflow you might want approval → approved → then a separate step to go live. For MVP, approve → live directly is fine.
6. **Approved branch — Send notification**
   Send notification to event.club.created_by.
Subject: Your event has been approved!
Body: [Event Title] has been approved and is now live. Students can register.
7. **Rejected branch**
   Else branch: Update Record → Status = draft.
Send notification to club admin: Event not approved. Reason: [rejection_reason field].
8. **Activate and test**
   Activate the flow. Create a test event, set status to Submitted. The approval task should appear for the college admin. Approve it and verify status goes to Live.


## Step 5 — Set up all Notifications

ServiceNow has a built-in Notifications engine. You will set up all email notifications for the entire app here — not just events.


1. **Open Notifications**
   In the navigation bar type "sysevent_email_action.list" and press Enter. This is the Notifications table. Click New to create each notification below.
2. **Notification 1 — Registration confirmed**
   Name: Registration Confirmed
Table: x_linq_registration
When to send: Record inserted
To: current.student
Subject: You are registered for [event name]
Body: Hi [student name], your registration for [event title] on [event date] is confirmed. Your QR pass will be available in the Student Portal.
3. **Notification 2 — Event reminder**
   This uses a Scheduled Flow (not a standard notification). Create in Flow Designer: Scheduled trigger, runs daily at 8am. Query: find all events where event_date = tomorrow AND status = live. For each event, query registrations. Send email to each registrant. Body: Reminder: [Event Title] is tomorrow at [start_time] in [venue].
4. **Notification 3 — Club approved**
   Name: Club Approved
Table: x_linq_club
When: Status changes to active
To: current.created_by
Subject: Club approved!
Body: Your club [name] has been approved by the college.
5. **Notification 4 — Event cancelled**
   Name: Event Cancelled
Table: x_linq_event
When: Status changes to cancelled
To: Query all registrations for this event, email each student
Subject: Event cancelled: [title]
Body: We are sorry to inform you that [event title] has been cancelled.
6. **Notification 5 — Attendance verified**
   Name: Attendance Verified
Table: x_linq_attendance
When: Record inserted
To: current.student
Subject: Attendance marked for [event name]
Body: Your attendance for [event title] has been recorded.


## Step 6 — Build Event ACLs


1. **Navigate to ACLs**
   Type "sys_security_acl.list" in navigation. Filter by linq app.
2. **ACL: Club Admin creates events**
   Type: record, Operation: create, Table: x_linq_event
Role: x_linq.club_admin
Condition: Club admin must have an active membership record in the event's club.
3. **ACL: Club Admin edits their events**
   Type: record, Operation: write, Table: x_linq_event
Role: x_linq.club_admin
Condition: Same as above — only edit events for clubs where they are a member.
4. **ACL: College Admin can approve events**
   Type: field, Operation: write, Table: x_linq_event, Field: status
Role: x_linq.college_admin
Condition: event.college == current user's college field
5. **ACL: College Admin cannot edit content**
   Type: field, Operation: write, Table: x_linq_event, Field: title
Role: x_linq.college_admin
Condition: false — college admin can never edit event title.
Repeat for: description, venue, event_date, capacity.
6. **ACL: Students read Live events**
   Type: record, Operation: read, Table: x_linq_event
Role: x_linq.student
Condition: current.status == "live" AND (current.scope == "inter_college" OR current.college == user.u_college)
7. **Test all ACLs**
   Log in as a student user. Navigate to the event list. You should only see Live events. Try to edit one — it should be blocked.


> **MODULE COMPLETE:** You have completed Member 2's module. Notify the team. Member 3 can now build the Registration table and reference the Event table. Member 5 can now also start building the event listing portal widget.


---


---
# MEMBER 3: Registration + Dynamic Forms
---


You are building the registration system — the most user-facing part of the backend. You also own the dynamic form system which is one of linq's key differentiators: clubs can add custom fields without any developer help.

Estimated time: 3 weeks | ServiceNow tools: App Engine Studio, Service Portal, Script Includes, Business Rules


> **DEPENDENCY:** You need Member 1's x_linq_club and Member 2's x_linq_event tables before you can build the Registration table. You CAN start the Form Template table (Step 1) immediately — it only references the event table which you can create a placeholder for.


## Step 1 — Build the Registration Form Template table

This table lets club admins define custom fields for their event registration forms. It is what makes your registration system "dynamic" — different events can ask for completely different information from students.


1. **Create the table**
   AES → Data → Add → Create table.
Label: Registration Form Template
Table: x_linq_form_template
2. **Add all fields**
   Add each field from the table below.


| Field Name | Type | Notes |
|---|---|---|
| `event` | Reference | References x_linq_event. Which event this template belongs to. Required. |
| `field_label` | String (100) | The question shown to students. e.g. "GitHub profile URL". Required. |
| `field_type` | Choice | Options: Text, Textarea, Dropdown, URL, Number, Email. Default: Text |
| `field_options` | String (500) | For Dropdown type only — comma-separated options. e.g. CSE,ECE,IT,MECH |
| `is_required` | True/False | Is this field mandatory? Default: false |
| `placeholder_text` | String (200) | Hint text shown inside the input. e.g. "https://github.com/yourname" |
| `sort_order` | Integer | Controls display order. Lower numbers show first. Default: 10 |


1. **Save and verify**
   Save the table. Type "x_linq_form_template.list" in navigation. Empty list confirms success.
2. **Test by creating a sample template**
   Create a test event first (ask Member 2 for a live test event). Then create 2–3 form template records for that event — e.g. "Year of Study" (Dropdown: 1,2,3,4) and "Why do you want to attend?" (Textarea). This tests that the reference works.


## Step 2 — Build the Registration table


1. **Create the table**
   AES → Data → Add → Create table.
Label: Registration
Table: x_linq_registration
2. **Add all fields**
   Add each field from the table below.


| Field Name | Type | Notes |
|---|---|---|
| `event` | Reference | References x_linq_event. Required. |
| `student` | Reference | References sys_user. The student registering. Required. |
| `registration_date` | Date/Time | When they registered. Auto-set to now on creation. |
| `qr_token` | String (100) | Unique token used for QR attendance. Auto-generated. Read-only. |
| `status` | Choice | Options: Registered, Checked In, Cancelled, Waitlisted. Default: Registered |
| `custom_field_data` | String (4000) | Stores dynamic form answers as JSON. e.g. {"year":"3","github":"..."}  |
| `cancelled_on` | Date/Time | Auto-set when status changes to Cancelled. |


1. **Make registration unique per student per event**
   Click on the table settings. Find "Unique keys". Add a unique constraint on: event + student. This prevents a student from registering twice for the same event.
2. **Save and verify**
   Save the table. Type "x_linq_registration.list" in navigation.


## Step 3 — Build the registration validation Business Rule

This rule checks three things when a student tries to register: (1) the event is Live, (2) if it is Inter-College, the student's college must be Verified, (3) the event is not full.


1. **Create the Business Rule**
   AES → Business Rules → New.
Name: Validate registration
Table: x_linq_registration
When: Before Insert
2. **Write the script**
   Enter the code below exactly:


```
(function executeRule(current, previous) {

    // 1. Check event is Live
    var event = new GlideRecord("x_linq_event");
    if (!event.get(current.event)) {
        current.setAbortAction(true);
        gs.addErrorMessage("Event not found.");
        return;
    }
    if (event.status != "live") {
        current.setAbortAction(true);
        gs.addErrorMessage("This event is not currently open for registration.");
        return;
    }

    // 2. Check Inter-College restriction
    if (event.scope == "inter_college") {
        var user = gs.getUser().getRecord();
        var college = new GlideRecord("x_linq_college");
        if (college.get(user.u_college)) {
            if (college.status != "verified") {
                current.setAbortAction(true);
                gs.addErrorMessage("Your college is not verified for inter-college events.");
                return;
            }
        }
    }

    // 3. Check capacity
    var regCount = new GlideAggregate("x_linq_registration");
    regCount.addQuery("event", current.event);
    regCount.addQuery("status", "registered");
    regCount.addAggregate("COUNT");
    regCount.query();
    if (regCount.next()) {
        var count = parseInt(regCount.getAggregate("COUNT"));
        if (count >= parseInt(event.capacity)) {
            current.setAbortAction(true);
            gs.addErrorMessage("This event is full. No more registrations available.");
        }
    }

})(current, previous);
```


1. **Save the rule**
   Click Submit.
2. **Test it**
   Create a test event with capacity = 1. Register one student. Try to register a second student — it should block with "event is full". Also set an event to Draft and try to register — it should block with "not open".


## Step 4 — Build the QR Token generation Script Include

A Script Include is a reusable server-side JavaScript function. You will create one that generates a unique token for each registration. Member 4 will also use this same Script Include for QR validation.


1. **Navigate to Script Includes**
   In ServiceNow navigation, type "sys_script_include.list" and press Enter. Click New.
2. **Configure the Script Include**
   Name: LinqQRHelper
Application: linq
Accessible from: All application scopes
Active: checked
3. **Write the script**
   Replace the default content with the code below:


```
var LinqQRHelper = Class.create();
LinqQRHelper.prototype = {
    initialize: function() {},

    generateToken: function(studentSysId, eventSysId) {
        var timestamp = new GlideDateTime().getNumericValue();
        var rawString = studentSysId + "_" + eventSysId + "_" + timestamp;
        var digest = new GlideDigest();
        return digest.getMD5Base64(rawString);
    },

    validateToken: function(token) {
        var reg = new GlideRecord("x_linq_registration");
        reg.addQuery("qr_token", token);
        reg.addQuery("status", "registered");
        reg.query();
        if (reg.next()) {
            return {
                valid: true,
                registrationId: reg.sys_id.toString(),
                studentName: reg.student.getDisplayValue(),
                eventName: reg.event.getDisplayValue()
            };
        }
        return { valid: false, message: "Invalid or already used QR code." };
    },

    type: "LinqQRHelper"
};
```


1. **Save the Script Include**
   Click Submit.
2. **Create Business Rule to auto-generate token on registration**
   AES → Business Rules → New.
Name: Generate QR token on registration
Table: x_linq_registration
When: Before Insert
Script:


```
(function executeRule(current, previous) {
    var helper = new LinqQRHelper();
    current.qr_token = helper.generateToken(
        current.student.toString(),
        current.event.toString()
    );
})(current, previous);
```


1. **Save and test**
   Create a registration record manually. After saving, check the qr_token field — it should be filled with a long string of letters and numbers. If empty, check the Script Include name spelling.


## Step 5 — Build the dynamic registration Service Portal widget

This is the form students fill in to register for an event. It reads the Form Template records you set up and builds the form dynamically.


> **HOW WIDGETS WORK:** Service Portal widgets use two scripts: a Server Script (runs on the server, fetches data) and a Client Controller (runs in the browser, handles UI). Both are written in JavaScript. Do not mix them up.


1. **Open Service Portal**
   In ServiceNow navigation, type "sp_widget.list" and press Enter. Click New.
2. **Configure the widget**
   Name: linq - Event Registration Form
ID: linq-event-registration
Application: linq
3. **Write the HTML template**
   In the HTML tab, enter the template below:


```
<div class="linq-reg-form">
  <h3>{{data.eventTitle}}</h3>
  <p>{{data.eventDate}} | {{data.venue}}</p>
  <hr/>
  <div ng-repeat="field in data.formFields | orderBy:'sort_order'">
    <label>{{field.field_label}} <span ng-if="field.is_required" style="color:red">*</span></label>
    <input ng-if="field.field_type=='text'" type="text"
           placeholder="{{field.placeholder_text}}"
           ng-model="c.formData[field.field_label]"
           class="form-control"/>
    <textarea ng-if="field.field_type=='textarea'"
              placeholder="{{field.placeholder_text}}"
              ng-model="c.formData[field.field_label]"
              class="form-control"></textarea>
    <select ng-if="field.field_type=='dropdown'"
            ng-model="c.formData[field.field_label]"
            class="form-control">
      <option ng-repeat="opt in field.options" value="{{opt}}">{{opt}}</option>
    </select>
    <br/>
  </div>
  <button ng-click="c.submitRegistration()" class="btn btn-primary">Register</button>
  <p ng-if="c.message" style="color:green">{{c.message}}</p>
  <p ng-if="c.error" style="color:red">{{c.error}}</p>
</div>
```


1. **Write the Server Script**
   In the Server Script tab, enter:


```
(function() {
    var eventId = $sp.getParameter("event_id") || input.event_id;
    if (!eventId) { data.error = "No event specified."; return; }

    var event = new GlideRecord("x_linq_event");
    if (event.get(eventId)) {
        data.eventTitle = event.title.toString();
        data.eventDate  = event.event_date.toString();
        data.venue      = event.venue.toString();
    }

    var templates = new GlideRecord("x_linq_form_template");
    templates.addQuery("event", eventId);
    templates.orderBy("sort_order");
    templates.query();
    data.formFields = [];
    while (templates.next()) {
        var field = {
            field_label:    templates.field_label.toString(),
            field_type:     templates.field_type.toString(),
            is_required:    templates.is_required.toString() == "true",
            placeholder_text: templates.placeholder_text.toString(),
            sort_order:     parseInt(templates.sort_order.toString()),
            options:        templates.field_options.toString().split(","),
        };
        data.formFields.push(field);
    }

    if (input && input.action == "register") {
        var reg = new GlideRecord("x_linq_registration");
        reg.event   = eventId;
        reg.student = gs.getUserID();
        reg.custom_field_data = JSON.stringify(input.formData);
        var result = reg.insert();
        if (result) { data.success = true; }
        else        { data.regError = "Registration failed. You may already be registered."; }
    }
})();
```


1. **Write the Client Controller**
   In the Client Controller tab, enter:


```
function($scope, spUtil) {
    var c = this;
    c.formData = {};
    c.submitRegistration = function() {
        c.server.update({ action: "register", formData: c.formData })
            .then(function(response) {
                if (response.data.success) {
                    c.message = "You are registered! Check your email for confirmation.";
                    c.error = "";
                } else {
                    c.error = response.data.regError || "An error occurred.";
                }
            });
    };
}
```


1. **Save the widget**
   Click Save.
2. **Test the widget**
   Open a Service Portal page. Add the widget to a page. Pass an event_id URL parameter. You should see the event details and your custom form fields. Fill the form and click Register — verify a Registration record was created in the database.


> **MODULE COMPLETE:** You have completed Member 3's module. Notify the team — especially Member 4, who needs the Registration table and the LinqQRHelper Script Include to build the scanner.


---


---
# MEMBER 4: QR Attendance + Scanner
---


You are building the most technically advanced module in the app — the QR attendance system. This is what makes linq fundamentally different from self-check-in platforms. Attendance is verified by a trusted club member, not the student themselves.

Estimated time: 3 weeks | ServiceNow tools: Service Portal, Script Includes, ACLs, Business Rules


> **DEPENDENCY:** You need Member 3's Registration table AND the LinqQRHelper Script Include before building the scanner. The Script Include is your validation engine. Confirm with Member 3 that both exist before starting Step 3.


## Step 1 — Build the Attendance table


1. **Create the table**
   AES → Data → Add → Create table.
Label: Attendance
Table: x_linq_attendance
2. **Add all fields**
   Add each field from the table below.


| Field Name | Type | Notes |
|---|---|---|
| `registration` | Reference | References x_linq_registration. The specific registration being verified. Required. |
| `student` | Reference | References sys_user. Auto-populated from registration.student. |
| `event` | Reference | References x_linq_event. Auto-populated from registration.event. |
| `verified_by` | Reference | References sys_user. The club member who scanned the QR. Auto-set. |
| `scan_timestamp` | Date/Time | When the QR was scanned. Auto-set to now. |
| `status` | Choice | Options: Attended, Partially Attended, Absent. Default: Attended. |
| `location_notes` | String (200) | Optional notes about where/when attendance was taken. |


1. **Make attendance unique per registration**
   In table settings, add a Unique Key on the "registration" field. A student cannot be marked as attended twice for the same registration.
2. **Save and verify**
   Save the table. Type "x_linq_attendance.list" in navigation.


## Step 2 — Build the auto-populate Business Rule for Attendance

When an attendance record is created, it should automatically fill in student, event, verified_by, and timestamp from the registration and current session.


1. **Create Business Rule**
   AES → Business Rules → New.
Name: Auto-populate attendance fields
Table: x_linq_attendance
When: Before Insert
2. **Write the script**
   Enter:


```
(function executeRule(current, previous) {
    if (current.registration) {
        var reg = new GlideRecord("x_linq_registration");
        if (reg.get(current.registration)) {
            current.student   = reg.student;
            current.event     = reg.event;
        }
    }
    current.verified_by    = gs.getUserID();
    current.scan_timestamp = new GlideDateTime();
})(current, previous);
```


1. **Also update the Registration status**
   Create a second Business Rule:
Name: Update registration on attendance
Table: x_linq_attendance
When: After Insert
Script:


```
(function executeRule(current, previous) {
    var reg = new GlideRecord("x_linq_registration");
    if (reg.get(current.registration)) {
        reg.status = "checked_in";
        reg.update();
    }
})(current, previous);
```


## Step 3 — Build the QR display widget (student's pass)

This widget shows the student their QR code on the portal. They open this page on their phone and the club member scans it at the event entrance.


> **HOW QR RENDERING WORKS:** The QR code is rendered client-side using a JavaScript library called qrcode.js. This is much simpler than generating an image on the server. The qr_token string from the database is passed to the library, which draws the QR in a canvas element in the browser.


1. **Create the widget**
   Go to sp_widget.list. Click New.
Name: linq - My QR Pass
ID: linq-qr-pass
Application: linq
2. **Add qrcode.js to the CSS/JS Dependencies**
   In the widget editor, find the "Link function" or "Dependencies" section. Add this CDN link: https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js
This loads the QR library in the browser.
3. **Write the HTML template**
   In the HTML tab, enter:


```
<div class="linq-qr-pass" style="text-align:center; padding:20px;">
  <div ng-if="data.error" style="color:red">{{data.error}}</div>
  <div ng-if="!data.error">
    <h3>{{data.eventTitle}}</h3>
    <p>{{data.eventDate}} | {{data.venue}}</p>
    <p><strong>{{data.studentName}}</strong></p>
    <div id="qr-code-container" style="margin:20px auto; display:inline-block;"></div>
    <p style="font-size:11px; color:#888;">Show this QR code at the entrance</p>
    <p style="font-size:10px; color:#aaa;">Ref: {{data.qrToken}}</p>
  </div>
</div>
```


1. **Write the Server Script**
   In the Server Script tab, enter:


```
(function() {
    var regId = $sp.getParameter("reg_id");
    if (!regId) { data.error = "No registration found."; return; }

    var reg = new GlideRecord("x_linq_registration");
    if (!reg.get(regId)) { data.error = "Registration not found."; return; }
    if (reg.student != gs.getUserID()) { data.error = "Access denied."; return; }

    data.qrToken     = reg.qr_token.toString();
    data.studentName = reg.student.getDisplayValue();

    var event = new GlideRecord("x_linq_event");
    if (event.get(reg.event)) {
        data.eventTitle = event.title.toString();
        data.eventDate  = event.event_date.toString();
        data.venue      = event.venue.toString();
    }
})();
```


1. **Write the Client Controller**
   In the Client Controller tab, enter:


```
function($scope, $timeout) {
    var c = this;
    if (c.data.qrToken) {
        $timeout(function() {
            new QRCode(document.getElementById("qr-code-container"), {
                text: c.data.qrToken,
                width: 240,
                height: 240,
                colorDark: "#000000",
                colorLight: "#ffffff",
            });
        }, 200);
    }
}
```


1. **Save the widget**
   Click Save.
2. **Test it**
   Create a test registration. Open the portal page with the QR widget and pass the registration sys_id as reg_id parameter. You should see a QR code image rendered on screen.


## Step 4 — Build the QR Scanner portal page

This is the page a club member opens on their phone to scan student QR codes at an event entrance. It uses the device camera to read the QR, then calls the LinqQRHelper Script Include to validate it.


1. **Create the scanner widget**
   Go to sp_widget.list. Click New.
Name: linq - QR Scanner
ID: linq-qr-scanner
Application: linq
2. **Add html5-qrcode library dependency**
   Add CDN link: https://unpkg.com/html5-qrcode@2.3.8/html5-qrcode.min.js
This library handles camera access and QR reading.
3. **Write the HTML template**
   In the HTML tab, enter:


```
<div class="linq-scanner" style="max-width:400px; margin:0 auto; padding:16px;">
  <h3>Event Scanner</h3>
  <p>Event: <strong>{{c.eventName || "Select an event first"}}</strong></p>
  <div id="reader" style="width:100%;"></div>
  <button ng-click="c.startScanner()" class="btn btn-primary" ng-if="!c.scanning">
    Start Scanner
  </button>
  <button ng-click="c.stopScanner()" class="btn btn-default" ng-if="c.scanning">
    Stop Scanner
  </button>
  <div ng-if="c.lastResult" style="margin-top:16px; padding:12px;
       border-radius:8px;" ng-class="{'alert-success': c.lastResult.valid,
       'alert-danger': !c.lastResult.valid}">
    <strong>{{c.lastResult.valid ? "VALID" : "INVALID"}}</strong><br/>
    <span>{{c.lastResult.studentName || c.lastResult.message}}</span>
  </div>
</div>
```


1. **Write the Server Script**
   In the Server Script tab, enter:


```
(function() {
    // Check scanner permission: user must have active club membership
    // with President or Secretary role
    var userId = gs.getUserID();
    var mem = new GlideRecord("x_linq_club_membership");
    mem.addQuery("member", userId);
    mem.addQuery("status", "active");
    mem.addQuery("role", "IN", "president,secretary");
    mem.query();
    if (!mem.hasNext()) {
        data.accessDenied = true;
        return;
    }

    // Handle scan validation
    if (input && input.action == "validate_qr") {
        var helper = new LinqQRHelper();
        var result = helper.validateToken(input.token);
        if (result.valid) {
            // Create attendance record
            var att = new GlideRecord("x_linq_attendance");
            att.registration = result.registrationId;
            att.insert();
            data.scanResult = result;
        } else {
            data.scanResult = result;
        }
    }
})();
```


1. **Write the Client Controller**
   In the Client Controller tab, enter:


```
function($scope) {
    var c = this;
    c.scanner = null;
    c.scanning = false;
    c.lastResult = null;

    c.startScanner = function() {
        c.scanner = new Html5Qrcode("reader");
        c.scanning = true;
        c.scanner.start(
            { facingMode: "environment" },
            { fps: 10, qrbox: { width: 250, height: 250 } },
            function(decodedText) {
                c.stopScanner();
                c.server.update({ action: "validate_qr", token: decodedText })
                    .then(function(resp) {
                        c.lastResult = resp.data.scanResult;
                        $scope.$apply();
                    });
            }
        ).catch(function(err) { console.log(err); });
    };

    c.stopScanner = function() {
        if (c.scanner) {
            c.scanner.stop();
            c.scanning = false;
        }
    };
}
```


1. **Save the widget**
   Click Save.
2. **Build the Scanner Portal Page**
   Go to sp_page.list → New.
Title: QR Scanner
ID: linq-scanner
Add the linq-qr-scanner widget to this page.
3. **Test the scanner**
   Open the scanner page on a mobile browser. Click "Start Scanner". Allow camera permissions. Point at a QR code generated by the QR pass widget. You should see "VALID" with the student name appear on screen. Check that an Attendance record was created.


## Step 5 — Build Attendance ACLs


1. **ACL: Only club members create attendance**
   Type: record, Operation: create, Table: x_linq_attendance
Role: x_linq.club_member
Condition: Check that the current user has an active club membership record with role President or Secretary for the event's club.
2. **ACL: No one edits attendance**
   Type: record, Operation: write, Table: x_linq_attendance
Role: x_linq.platform_admin only (no condition)
This means only platform_admin can ever edit an attendance record after creation — not even the club member who created it.
3. **ACL: Students read their own attendance**
   Type: record, Operation: read, Table: x_linq_attendance
Role: x_linq.student
Condition: current.student == gs.getUserID()
4. **ACL: Club Admins read event attendance**
   Type: record, Operation: read, Table: x_linq_attendance
Role: x_linq.club_admin
Condition: The attendance record's event belongs to a club where this user is an admin.
5. **Test all ACLs**
   Log in as a student. Check that you can see your own attendance records but not others. Log in as a non-club-member and try to access the scanner page — it should show access denied.


> **MODULE COMPLETE:** You have completed Member 4's module. Notify the team. Member 5 can now use real attendance data in their dashboards. Schedule an integration test session with Member 3 to do a full QR scan end-to-end.


---


---
# MEMBER 5: Dashboards + Student Portal
---


You are building everything the end user actually sees. The student portal is the face of linq — this is where students discover events, register, and access their QR passes. You also build the dashboards for every role.

Estimated time: 3 weeks | ServiceNow tools: Service Portal, UI Builder, Native Reporting, Homepages


> **START EARLY:** You can start Step 1 (portal setup and homepage structure) immediately after the common setup. Use placeholder data while other modules are being built. Do not wait for all 4 modules to be done before starting.


## Step 1 — Set up the Service Portal

Service Portal is the consumer-facing website in ServiceNow. You will create the linq portal, set its theme, and build the page structure.


1. **Open Service Portal Setup**
   In the navigation bar, search for "Service Portal". Click "Service Portal Configuration". This opens the portal management tool.
2. **Create a new portal**
   Click "Create a new portal".
Title: linq
URL Suffix: linq
This means your portal URL will be: https://yourinstance.service-now.com/linq
Click Create.
3. **Set up the portal theme**
   In the portal editor, click "Themes". Click New.
Name: linq Theme
Colors: Set Primary to a dark navy or your team's chosen brand color.
Font: Leave as default.
Apply the theme to your portal.
4. **Create the main navigation menu**
   In the portal editor, click "Menus". Create a menu with these items:
- Home (link to /linq)
- Browse Events (link to /linq?id=linq-events)
- My Registrations (link to /linq?id=linq-my-events)
- My QR Passes (link to /linq?id=linq-qr-list)
5. **Set the portal as the default for students**
   In portal settings, set "Login Page" to the linq portal login. Students who log in will land on the linq portal home.


## Step 2 — Build the Event Browse page

This is the page students see when they first open linq — a list of all events they can register for.


1. **Create a new portal page**
   In the Service Portal editor, click "Pages". Click New.
Title: Browse Events
ID: linq-events
2. **Create the Event Listing widget**
   Go to sp_widget.list → New.
Name: linq - Event Listing
ID: linq-event-listing
3. **Write the Server Script for the widget**
   In the Server Script tab, enter:


```
(function() {
    var userCollege = gs.getUser().getRecord().getValue("u_college");

    var events = new GlideRecord("x_linq_event");
    events.addQuery("status", "live");
    events.addQuery("event_date", ">=", new GlideDate().getLocalDate());

    // College Only events: only show user's college
    // Inter-College events: show to all verified users
    // We get both and filter client-side for simplicity
    events.orderByDesc("event_date");
    events.query();

    data.events = [];
    while (events.next()) {
        var scope = events.scope.toString();
        if (scope == "inter_college" || events.college == userCollege) {
            data.events.push({
                sys_id:    events.sys_id.toString(),
                title:     events.title.toString(),
                club:      events.club.getDisplayValue(),
                date:      events.event_date.toString(),
                venue:     events.venue.toString(),
                scope:     scope,
                capacity:  events.capacity.toString(),
                banner:    events.banner_url.toString(),
            });
        }
    }
})();
```


1. **Write the HTML template**
   In the HTML tab, enter:


```
<div class="linq-event-list">
  <h2>Upcoming Events</h2>
  <div ng-if="data.events.length == 0">
    <p>No upcoming events found.</p>
  </div>
  <div class="row">
    <div class="col-md-4" ng-repeat="event in data.events">
      <div class="panel panel-default">
        <div class="panel-body">
          <span ng-if="event.scope=='inter_college'"
                class="label label-info">Inter-College</span>
          <span ng-if="event.scope=='college_only'"
                class="label label-default">My College</span>
          <h4>{{event.title}}</h4>
          <p>{{event.club}}</p>
          <p>{{event.date}} | {{event.venue}}</p>
          <a ng-href="?id=linq-register&event_id={{event.sys_id}}"
             class="btn btn-primary btn-sm">Register</a>
        </div>
      </div>
    </div>
  </div>
</div>
```


1. **Save and add widget to page**
   Save the widget. Go back to the Browse Events page. Add the linq-event-listing widget to the page layout. Save the page.
2. **Test it**
   Open your portal URL: yourinstance.service-now.com/linq. You should see event cards. If you see no events, check that test events have status = live and the user has the college field set.


## Step 3 — Build the My Events and QR Pass pages


1. **Create My Events page**
   New portal page: Title: My Registrations, ID: linq-my-events
2. **Create My Events widget**
   New widget: Name: linq - My Registrations, ID: linq-my-regs
Server Script:


```
(function() {
    var userId = gs.getUserID();
    var regs = new GlideRecord("x_linq_registration");
    regs.addQuery("student", userId);
    regs.orderByDesc("sys_created_on");
    regs.query();
    data.registrations = [];
    while (regs.next()) {
        data.registrations.push({
            sys_id:    regs.sys_id.toString(),
            event:     regs.event.getDisplayValue(),
            date:      regs.event.event_date.toString(),
            status:    regs.status.toString(),
            qr_token:  regs.qr_token.toString(),
        });
    }
})();
```


1. **Write the HTML for My Events**
   Show a table of registrations. For each one, show a "View QR Pass" link that goes to the linq-qr-pass page with the registration sys_id as a URL parameter.
2. **Connect to Member 4's QR pass widget**
   The "View QR Pass" link should go to: ?id=linq-qr-pass&reg_id={{reg.sys_id}}. This links directly into Member 4's widget. Test that clicking the link opens the QR code page.
3. **Add cancellation button**
   Add a "Cancel Registration" button. On click, call server with action=cancel. Server Script: find the registration, set status=cancelled, update. Add a check: do not allow cancellation within 24 hours of the event.


## Step 4 — Build the Club Admin Dashboard

ServiceNow Homepages are the simplest way to build dashboards. They use native Reports — no custom code needed.


1. **Create a Homepage**
   In ServiceNow navigation, type "pa_dashboards.do" and press Enter. Click "New". Name: linq Club Admin Dashboard. Application: linq.
2. **Create Report 1 — Upcoming events count**
   Go to Reports → Create → New.
Name: My Upcoming Events
Table: x_linq_event
Type: List
Filters: Club is one of [my clubs] AND status = live AND event_date >= today
Group by: None
Save and Add to Dashboard.
3. **Create Report 2 — Registrations per event**
   New Report.
Name: Registrations by Event
Table: x_linq_registration
Type: Bar chart
Group by: event
Filters: event.club is one of [my clubs]
Save and Add to Dashboard.
4. **Create Report 3 — Attendance rate**
   New Report.
Name: Attendance Rate
Table: x_linq_attendance
Type: Donut
Filters: event.club is one of [my clubs]
Group by: status
Save and Add to Dashboard.
5. **Create Report 4 — Member count**
   New Report.
Name: Club Members
Table: x_linq_club_membership
Type: Single Score
Filters: club is one of [my clubs] AND status = active
Save and Add to Dashboard.
6. **Arrange the dashboard layout**
   Drag reports into a 2×2 grid on the dashboard. Put the Registration bar chart as the main wide widget at the top.


## Step 5 — Build the College Admin Dashboard


1. **Create College Admin Homepage**
   New dashboard: linq College Admin Dashboard
2. **Report: Pending approvals**
   Table: x_linq_club, Filter: status = pending_approval AND college = my college. Type: List. This shows what the college admin needs to act on.
3. **Report: Active clubs count**
   Table: x_linq_club, Filter: status = active AND college = my college. Type: Single Score.
4. **Report: Events this month**
   Table: x_linq_event, Filter: college = my college AND event_date is this month. Type: Bar chart, Group by: week.
5. **Report: Total registrations**
   Table: x_linq_registration, Filter: event.college = my college. Type: Single Score.
6. **Report: Attendance trend**
   Table: x_linq_attendance, Filter: event.college = my college. Type: Line chart, Group by: week.


## Step 6 — Build export reports

Club Admins need to download attendance and registration lists. ServiceNow Reporting handles this natively.


1. **Create Registration export report**
   New Report.
Name: Event Registration List
Table: x_linq_registration
Type: Table (list view)
Columns: student name, email, registration date, status, custom_field_data
Filter: event (prompt — user picks)
Save.
This report can be exported to CSV or Excel using the Export button in the report viewer.
2. **Create Attendance export report**
   New Report.
Name: Event Attendance Sheet
Table: x_linq_attendance
Type: Table
Columns: student name, scan_timestamp, verified_by, status
Filter: event (prompt)
Save.
3. **Make reports accessible to Club Admins**
   Go to each report's properties. Set "Visible to" to the club admin role. Club Admins will see these in their Reports section.
4. **Test exports**
   Run the Registration List report for a test event. Click the Export button. Select CSV. Verify the file downloads with the correct data.


> **MODULE COMPLETE:** You have completed Member 5's module. Notify the team that the portal and dashboards are ready. Schedule the full integration testing session with all members together.


---

# Part 6 — Integration and Testing (All Members, Weeks 10–11)

You have all finished your individual modules. Now you bring them together and test the full end-to-end system. Run every flow below in order. Document every bug you find — bugs during integration are completely normal and expected.


> **HOW TO TEST:** Assign one person to be the "tester" and one to be the "debugger" for each flow. The tester follows the steps exactly. The debugger watches the ServiceNow backend (system logs, record changes) to see what is happening.


## Integration Flow A — College onboarding

1. **Platform Admin creates college**
   Log in as platform_admin test user. Create a new College record: name, code, email domain. Set status = Pending. Save.
2. **Platform Admin verifies college**
   Open the college record. Change status to Verified. Save. Expected: College status = Verified.
3. **Assign college to College Admin user**
   Go to User Administration. Open the College Admin test user. Set the "College" field to the college you just created. Save.
4. **Verify College Admin sees the college**
   Log out. Log in as the College Admin user. Navigate to x_linq_college.list. You should see exactly one record — your college. You should NOT see any other colleges.


## Integration Flow B — Club creation and approval

1. **Club Admin creates a club**
   Log in as a Club Admin test user (who has the u_college field set). Create a new Club record. Select the College. Set status to Draft. Save.
2. **Club Admin submits for approval**
   Change club status to Pending Approval. Save. Expected: College Admin receives a notification email. An approval task is created in Flow Designer.
3. **College Admin approves**
   Log in as College Admin. Find the approval task (go to My Approvals or the club record). Click Approve. Expected: Club status changes to Active. Club Admin receives approval notification.
4. **Verify**
   Check x_linq_club.list. Club should show status = Active with an approved_on date.


## Integration Flow C — Event creation and approval

1. **Club Admin creates event**
   Log in as Club Admin. Create a new Event record under the Active club. Fill all required fields. Status = Draft. Save. Expected: College field auto-populates.
2. **Club Admin submits event**
   Change status to Submitted. Save. Expected: College Admin receives notification. Approval task created.
3. **College Admin approves event**
   Log in as College Admin. Approve the event. Expected: Event status → Live. Club Admin notified.
4. **Verify student can see it**
   Log in as student (with matching college). Open portal. Go to Browse Events. You should see the event card.


## Integration Flow D — Student registration

1. **Student registers**
   As student user, click Register on the event card. The dynamic registration form should appear. Fill in any custom fields. Click Register. Expected: Registration record created. QR token generated. Confirmation email sent.
2. **Student views QR pass**
   Go to My Registrations. Click "View QR Pass". Expected: QR code renders in the browser. Token visible below.
3. **Verify registration record**
   Log in as Club Admin. Go to x_linq_registration.list. Filter by your event. You should see the student's registration with status = Registered and a non-empty qr_token.


## Integration Flow E — QR attendance scan

1. **Club member opens scanner**
   Log in as a user who has an active club_membership record with role = President. Open the scanner page on a mobile browser. Expected: Scanner loads. Start Scanner button visible.
2. **Scan the student QR**
   Click Start Scanner. Allow camera access. Hold up the QR code from Flow D step 2. Expected: Camera reads the QR. Server validates token. Attendance record created. "VALID" message shows on screen with student name.
3. **Verify attendance record**
   Go to x_linq_attendance.list. You should see a record with the student, event, verified_by (the club member), and scan_timestamp. Registration status should now be Checked In.
4. **Test invalid QR**
   Type a random string into the scanner manually (or scan a non-linq QR code). Expected: "INVALID" error message. No attendance record created.
5. **Test duplicate scan**
   Scan the same QR code a second time. Expected: Blocked by the unique constraint on the attendance table. Error shown.


## Common bugs during integration


| Field Name | Type | Notes |
|---|---|---|
| `Student sees no events` | Check if u_college is set on the student's user record. Check if event status is actually "live". Check the Event ACL condition. | undefined |
| `Approval task not created` | Check if the Flow Designer flow is activated. Check the trigger condition — status must change to exactly "pending_approval" (check case sensitivity). | undefined |
| `QR token is empty` | Check if the LinqQRHelper Script Include name matches exactly what the Business Rule calls. Check if the Business Rule is set to "Before Insert". | undefined |
| `Scanner shows access denied` | Check if the logged-in user has an x_linq_club_membership record with role = president or secretary AND status = active. | undefined |
| `Attendance record not created` | Check if the QR token in the database exactly matches what was scanned. Check the LinqQRHelper validateToken function — print gs.log() output to debug. | undefined |
| `Dashboard shows no data` | Make sure test records were created after setting up all tables. Dashboards only show data that exists. Create 5–10 test registrations to see the charts populate. | undefined |


## Week 12 — Portfolio preparation


1. **Load test data**
   Create at least: 2 colleges, 4 clubs, 8 events, 30 registrations, 20 attendance records. This makes dashboards look meaningful in demos.
2. **Record a demo video**
   Record a 10-minute walkthrough showing all 5 integration flows above. Use screen recording software. This is the most important portfolio asset.
3. **Each member writes their contribution summary**
   One page: what you built, which ServiceNow components you used (list them: App Engine Studio, Flow Designer, ACLs, Script Includes, etc.), one technical challenge you solved and how. Add this to your resume and LinkedIn.
4. **Push application to update set**
   In ServiceNow, go to System Update Sets. Capture all your app changes in a single update set. Export it as XML. This is how you share or back up a ServiceNow app.
5. **Document what you would build next**
   Write a short list of what Phase 2 would include: co-hosted events, payment integration, alumni features. This shows interviewers that you understand product thinking, not just implementation.

