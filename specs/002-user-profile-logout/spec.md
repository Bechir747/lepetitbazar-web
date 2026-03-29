# Feature Specification: User Profile & Logout in Sidebar

**Feature Branch**: `002-user-profile-logout`
**Created**: 2026-03-28
**Status**: Draft
**Input**: User description: "user (manager or seller) has the ability to logout, and has the ability to see his account details and his email in the sidebar"

## Clarifications

### Session 2026-03-28

- Q: Should "Sign out" be accessible on mobile without opening the sidebar, or is opening the sidebar sufficient? → A: Add a "Sign out" option to the mobile top bar for direct access without opening the sidebar.

## User Scenarios & Testing

### User Story 1 — View Account Identity in Sidebar (Priority: P1)

Any logged-in user (manager or seller) can see their own name and email address displayed at the bottom of the sidebar at all times, so they always know which account they are using without navigating anywhere.

**Why this priority**: Identity visibility is foundational — especially in a shared-device retail context where multiple staff members may use the same device in shifts.

**Independent Test**: Log in as any user and verify name and email appear in the sidebar footer without any additional navigation.

**Acceptance Scenarios**:

1. **Given** a manager is logged in, **When** they look at the sidebar, **Then** they see their full name and email in the sidebar footer
2. **Given** a seller is logged in, **When** they look at the sidebar, **Then** they see their own full name and email (not another seller's)
3. **Given** a long name or email address, **When** it is displayed, **Then** it is truncated gracefully and does not overflow the sidebar

---

### User Story 2 — Sign Out (Priority: P2)

Any logged-in user can sign out from any page by clicking a "Sign out" button in the sidebar, which ends their session and returns them to the login screen. On mobile viewports, a "Sign out" button is also accessible directly in the mobile top bar without requiring the user to open the sidebar first.

**Why this priority**: Essential for security in a shared-device environment — sellers must be able to hand off the device after their shift, including when using the app on a phone or small tablet.

**Independent Test**: Log in, click "Sign out" from the sidebar (desktop) and from the mobile top bar (mobile), verify redirection to login page and that navigating back does not restore authenticated state.

**Acceptance Scenarios**:

1. **Given** any authenticated user on desktop, **When** they click "Sign out" in the sidebar footer, **Then** their session is terminated and they are redirected to the login page
2. **Given** any authenticated user on a mobile viewport, **When** they tap "Sign out" in the mobile top bar, **Then** their session is terminated and they are redirected to the login page — without needing to open the sidebar first
3. **Given** a user has just signed out, **When** they press the browser back button, **Then** they remain on the login page and cannot access protected pages
4. **Given** a user clicks "Sign out", **When** the sign-out completes, **Then** no sensitive data (name, orders, performance stats) is accessible

---

### Edge Cases

- What happens if the sign-out network call fails? The session should still be cleared locally and the user redirected to login.
- What if `email` is empty (e.g., legacy account created before the email field was added)? The email line should simply not render or show a placeholder.
- Long email addresses (e.g., 60+ characters) must truncate within the 224px sidebar without breaking layout.

## Requirements

### Functional Requirements

- **FR-001**: The sidebar MUST display the logged-in user's full name in a footer section at the bottom
- **FR-002**: The sidebar MUST display the logged-in user's email address below the full name
- **FR-003**: The sidebar MUST include a "Sign out" button visible to all authenticated users (manager and seller)
- **FR-004**: On mobile viewports, the mobile top bar MUST include a "Sign out" button accessible without opening the sidebar
- **FR-005**: Clicking "Sign out" (from either the sidebar or mobile top bar) MUST terminate the user's session and redirect to the login page
- **FR-006**: After signing out, navigating back (browser history) MUST NOT restore access to protected pages
- **FR-007**: Long names and emails MUST be truncated to fit within the sidebar without causing horizontal overflow

### Key Entities

- **User Profile**: The logged-in user's stored identity — full name, email address, role

## Success Criteria

### Measurable Outcomes

- **SC-001**: Any logged-in user can identify themselves at a glance from any page without clicking or navigating
- **SC-002**: Sign-out completes and the login page appears within 1 second of clicking the button
- **SC-003**: After sign-out, zero protected pages are accessible via browser navigation — every attempt redirects to login
- **SC-004**: Name and email display correctly on all supported viewport widths (375px to 1920px) without layout overflow
- **SC-005**: On mobile (375px–1023px), "Sign out" is reachable in a single tap from the top bar without opening the sidebar

## Assumptions

- The user's full name and email address are already stored in the user profile and available to the sidebar without an additional network request
- Both managers and sellers see the identical footer (no role-specific differences in the account strip)
- No password change or profile editing is included in this feature — this is display and sign-out only
- The "Sign out" action is always available and does not require a confirmation dialog
