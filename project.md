# UI Components Project

This is a Next.js project structured around a reusable UI components library. The main principle is **reuse before rebuild**: whenever you need a new feature, first check the `ui-components` folder. If possible, compose existing UI components into a new one and place it in the `components` folder.

## Project Structure

### 📂 ui-components
Contains the base reusable UI elements.
> **👉 Always check here before creating new components. Avoid duplicating functionality.**

### 📂 components
Contains composed components built from `ui-components`.

**Examples:**
- `video-player`
- `video-card`

## Layouts

The project includes two main layout types inside the `app` folder:

app/
  -(user-pages)/
    -layout.tsx
    -page.tsx
    -survey/page.tsx
    -workout/page.tsx
  -(admin-pages)/
    -layout.tsx
    -admin/
        -page.tsx

### User Pages (`user-pages`)
- **Design**: Mobile-first, optimized for screens up to ~600px (see Tailwind breakpoints)
- **Header**:
  - Left: bttb.ai logo
  - Right: User avatar (if authenticated) + hamburger menu with default options (including Sign Out)

### Admin Pages (`admin-pages`)
- **Design**: Desktop-first, but responsive for mobile access
- **Header**: Same structure as user pages

## Pages

### User Pages

#### page.tsx (Home / Landing Page)
Entry page for all users (authenticated or not).

**Content:**
- Text block
- Login block (if not authenticated)
- CTA block (Start Daily Workout) (if authenticated)
- Additional sections with grouped text + images

#### survey/page.tsx (Survey Page)
Triggered when a user clicks the CTA on the landing page.

**Sequential survey flow:**
1. **User Info Form** (First Name, Last Name, Age, Sex)
   - Skipped if info already available
2. **Primary Questions**
   - 1st, 2nd, and 3rd level questions (radio options, single choice)
   - After Q1 and Q2 → only "Next" available
   - After Q3 → "Continue Survey" or "Start Spiritual Workout"
3. **Optional Questions**
   - 4th and 5th questions if the user continues survey

#### workout/page.tsx (Workout Page)
Displays a modal with checklist steps:

- [ ] Step 1 - Video: Daily Spiritual Warmup
- [ ] Step 2 - Video ???
- [ ] Step 3 - Video ???
- [ ] Step 4 - Video ???
- [ ] Step 5 - Video ???
- [ ] Step 6 - Chat with Librarian

**Rules:**
- Start button disabled until at least one option is checked
- Steps play sequentially: next step unlocked once the previous is completed

### Video Player Component
A modular component for YouTube videos with the following structure:

- **Header/Banner** → Video title
- **Player** → Embedded YouTube video
- **Description** → Optional, displayed below player
- **Playlist** → All workout steps:
  - ✅ **Completed steps** → Green
  - 🚫 **Skipped steps** → Greyed out
  - 🔵 **Current step** → Blue
  - ⚫ **Upcoming steps** → Black