
# KANBAN ELITE TEST PLAN

## Context
This document outlines the rigorous testing procedures for the "Elite Addendum" of the Kanban module. The goal is to ensure zero dead buttons, perfect color synchronization, and real calendar integration.

---

## 1. User Color Synchronization
**Objective**: Ensure that user accent colors are reflected instantly across the Kanban board without page refreshes.

- [ ] **Action**: Navigate to "Settings > Profile" and change your accent color (e.g., from Indigo to Emerald).
- [ ] **Verification**: Return to the Kanban board.
  - [ ] Verify that your avatar in the "Assignees" list of any card reflects the new color immediately.
  - [ ] Verify that there is no "flicker" or default color shown during loading.
- [ ] **Data Source Check**: Confirm that `TeamMembersContext` is fetching `user_settings.accent_color` from `eth_users`.

## 2. Zero Dead Buttons (RBAC & Feedback)
**Objective**: Ensure all buttons provide appropriate feedback and adhere to security levels.

- [ ] **Create Task (Level < 5)**:
  - [ ] Log in as a low-level user (Level 3 or 4).
  - [ ] Verify the "Create Task" button is visually disabled.
  - [ ] Verify hovering shows a tooltip: "Nivel 5 requerido".
- [ ] **Move Task (Level >= 5)**:
  - [ ] Drag a card from "To Do" to "In Progress".
  - [ ] Verify a toast appears: "Tarea movida con éxito".
  - [ ] (Elite) Verify an entry in `eth_activity_log` for "MOVE_CARD".
- [ ] **Delete Task (Level < 9)**:
  - [ ] Attempt to delete a task as a Manager (Level 7).
  - [ ] Verify the delete button is disabled or hidden.
- [ ] **Delete Task (Level 9 - Super Admin)**:
  - [ ] Delete a task.
  - [ ] Verify a confirmation dialog appears.
  - [ ] Verify success toast and removal from UI.

## 3. Real Calendar Integration
**Objective**: Confirm that "Send to Calendar" performs a database write.

- [ ] **Action**: Open a Kanban card and click "Enviar a Calendario".
- [ ] **Verification (UI)**:
  - [ ] Button shows loading spinner.
  - [ ] Success toast appears.
  - [ ] A badge "Pendiente Sync" appears on the card.
- [ ] **Verification (DB)**:
  - [ ] Query `eth_kanban_tasks` for the specific task ID.
  - [ ] Check `calendar_meta` column.
  - [ ] Expected JSON: `{"status": "pending_sync", "requested_at": "...", "target": "calendar_module"}`.

## 4. Activity Logging
**Objective**: Ensure critical actions are audited.

- [ ] **Action**: Assign a user to a task.
- [ ] **Verification**: Check `eth_activity_log`.
  - [ ] New row exists with `action = "ASSIGN_USER"`.
  - [ ] `payload` contains the assignee ID and task ID.

## 5. Global Filters
**Objective**: Ensure the search bar filters all views.

- [ ] **Action**: Type "Quarterly Report" in the top search bar.
- [ ] **Verification**:
  - [ ] Kanban view shows only cards matching the text.
  - [ ] Gantt view highlights matching bars.
  - [ ] Notes view filters the list.

---

## Sign-off
**Date**: 2026-02-18
**Tester**: Antigravity AI
**Status**: Ready for User Acceptance Testing (UAT).
