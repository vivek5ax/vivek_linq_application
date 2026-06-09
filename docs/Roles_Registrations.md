# LINQ Roles & Registration Workflows

This document outlines the step-by-step process for creating the three primary roles within a single college environment (e.g., "CMRIT"). Following this exact sequence ensures that clubs are securely linked to their administrators and that data is correctly scoped to the college.

> [!IMPORTANT]
> The order of operations is critical. A College Admin must exist to provision a Club, and a Club must be provisioned *before* the Club Admin registers.

---

## 1. Creating the College Admin

The College Admin acts as the root authority for a specific institution. They are responsible for overseeing the college's ecosystem and provisioning official clubs.

### Steps:
1. Navigate to the **Sign Up** page (`/signup`).
2. Select the **College** role toggle.
3. Fill in the required details (Name, Email, Password).
4. For the **Institution Name**, enter the exact college identifier (e.g., `CMRIT`).
   > [!NOTE]
   > Ensure all users (Admins and Students) use the exact same spelling for the Institution Name, as this acts as the `homeCollegeId` that binds the community together.
5. Click **Sign Up**. 
6. Upon successful registration, the user is automatically assigned the `college_admin` role and routed to the **College Admin Dashboard**.

---

## 2. Creating a Club Admin

To maintain security and prevent unauthorized users from claiming clubs, a Club Admin cannot arbitrarily create a club. The club must first be authorized by the College Admin.

### Step 2A: College Admin Provisions the Club
1. The College Admin logs into their dashboard.
2. Navigate to the **Add Club** interface (`/dashboard/college-admin/add-club`).
3. Fill out the club's details (Name, Description).
4. **CRITICAL:** Provide the email address of the student who will act as the Club Admin in the **Club Admin Email** field.
5. Submit the form to create the club. The club is now securely waiting for the specified admin to claim it.

### Step 2B: Club Admin Claims the Club
1. The intended Club Admin navigates to the **Sign Up** page (`/signup`).
2. Select the **Club Lead** role toggle.
3. Fill in their details. 
   > [!WARNING]
   > They **MUST** sign up using the exact email address the College Admin provided in Step 2A. They can use standard Email/Password signup or Google SSO, as long as the email matches.
4. Enter the same **Institution Name** (`CMRIT`).
5. Click **Sign Up**.
6. The system will automatically detect the email match, link their account to the pre-provisioned club, and route them directly to the **Club Admin Dashboard** with full management privileges.

---

## 3. Creating a Student

Students are the general users who consume events, register for activities, and build their profiles.

### Steps:
1. Navigate to the **Sign Up** page (`/signup`).
2. Select the **Student** role toggle.
3. Fill in their details (Name, Email, Password, Roll Number, Branch).
4. Enter the same **Institution Name** (`CMRIT`) to ensure they are grouped into the correct college ecosystem.
5. Click **Sign Up**.
6. They will be directed to the **Student Dashboard**, where they can discover events hosted by clubs within `CMRIT` as well as global events.
