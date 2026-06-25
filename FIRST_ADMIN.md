# First Admin Login & Password Setup Guide

This guide establishes the starting setup configuration for the **Outing Obsession Tour and Travels** administrator console terminal.

---

## 1. Default Access Credentials

On clean database installations, the fallback database engine and Supabase migrations automatically seed a single, immutable master admin account with the following credentials:

*   **Default Username / Email:** `admin@outingobsession.com`
*   **Default Password:** `admin_password_123`

---

## 2. Step-by-Step Initial Login & Hardening Guide

Follow these steps immediately after first launching of the website:

1.  **Navigate to Login Portal:** Open your browser and navigate to the admin routing slot:
    ```
    https://outingobsession.com/#/admin-login
    ```
    *(Alternatively, during local debugging, open `http://localhost:3000/#/admin-login`)*
2.  **Authenticate Session:** Enter the default email as `admin@outingobsession.com` and default password as `admin_password_123` inside input cards and click **Enter Admin Dashboard**.
3.  **Navigate to Access Settings:** Once loaded into the dashboard, select the **Access Settings** tab on the left admin navigational sidebar rail.
4.  **Rotate Password:**
    *   Find the **Update Account Password** section.
    *   Enter a new, highly secure password (minimum 6 characters, mixing characters, digits, and complex cases).
    *   Verify by repeating the exact digits in the confirmation input block.
    *   Click **Commit Settings Update**. A success alert box will slide into view, confirming database write success.
5.  **Verify New Credentials:** Click **Logout** at the top bar of the application, and attempt to re-enter using the new rotated password. This guarantees your credentials are secure and updated.

---

## 3. Password Reset / Recovery Protocol

If you forget your password at any stage, use the automated reset handler:

1.  Navigate to `#/admin-login` and click the **Forgot?** text trigger above the password block.
2.  Input your locked administration email: `admin@outingobsession.com`.
3.  Click **Send Reset Link**.
4.  **Local Development Context:** Check your backend console terminal running Node.js / Express. The server prints a simulated recovery log detail showing an active recovery link:
    ```
    [EMAIL SERVICE LOG] Admin Password Recovery dispatched to admin@outingobsession.com
    Reset URL token: http://localhost:3000/#/admin-login?reset_token=outing_obsession_reset_token_...
    ```
5.  **Production Context:** The Resend email service dispatches a custom styled HTML invitation email to your admin inbox containing the direct URL.
6.  Clicking that link loads a specialized **Set New Password** form directly inside the browser. Submit your replacement credentials to instantly restore full access.
