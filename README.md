# BugBoard

A lightweight bug tracker for student groups and tiny dev teams, open to verified users with `@ac.bd` or `@gmail.com` email addresses. Report bugs, set priority and status, note who is fixing them, and keep the discussion on the bug itself.

Built for CSE-2340 Mini Project 5-6 (React SPA + Firebase Authentication and Firestore).

> **Note:** the assignment specifies `@ac.bd` addresses only. This version also accepts `@gmail.com`. To restore the `@ac.bd`-only rule, change `src/lib/validators.js` and the domain line in `firestore.rules`.

## Features

- React single page application built with Vite, React Router and ShadCN/ui
- Routes: `/` (Home), `/login`, `/register`, `/dashboard`, `/notes`, and a `*` not-found fallback
- Shared layout with navigation, active-page highlighting, the signed-in user's email and a sign-out button
- Reusable components: `PageHeading`, `SummaryCard`, `NoteForm`, `NoteItem`, `ProtectedRoute`, `Layout`
- ShadCN/ui components used: Button, Card, Input, Label, Textarea, Alert, Dialog
- Email/password registration and login restricted to `@ac.bd` (including subdomains such as `student@iiuc.ac.bd`) and `@gmail.com`
- Email verification is compulsory; unverified users are kept out of the workspace and can resend the email
- Auth state is tracked with `onAuthStateChanged`, so refreshing the browser keeps a valid user signed in
- `/dashboard` and `/notes` are protected; unauthenticated users are redirected to `/login`
- Bug reports (stored as notes): create, list, edit and delete, each limited to the signed-in user's own UID
- Task states (Open, In progress, Resolved, Closed) with a quick status change and a status filter
- Priority (Low, Medium, High, Critical), an "Assigned to" name, and a comment thread on each bug
- Dashboard counts bugs by status and lists high-priority bugs that still need attention
- Firestore Security Rules enforce authentication, verified email, allowed email domain and ownership
- Responsive layout for mobile and desktop

## Route plan

| Path | Access | Purpose |
| --- | --- | --- |
| `/` | Public | Landing page |
| `/login` | Public | Sign in (also handles the "verify your email" step) |
| `/register` | Public | New user registration |
| `/dashboard` | Protected | Welcome message and bug overview |
| `/notes` | Protected | "My Bugs": add, view, edit and delete bug reports |
| `*` | Public | Not-found page |

## Firestore data model

Exactly one collection, `notes`. A bug report is one note:

| Field | Value |
| --- | --- |
| `title` | String |
| `content` | String |
| `userId` | Firebase Authentication UID (String) |
| `createdAt` | Firestore Timestamp |

For BugBoard, `title` is the bug title and `content` holds a JSON string with the bug's `status`, `priority`, `assignee`, `description` and `comments`. This keeps the schema exactly as the assignment requires. See `src/lib/bugs.js`.

## Installation

Requirements: Node.js 18 or newer.

```bash
npm install
cp .env.example .env     # then fill in your Firebase values
npm run dev
```

The app opens at http://localhost:5173.

## Environment variables

Firebase web configuration is read from environment variables. Copy `.env.example` to `.env` and replace the placeholders:

| Variable | Where to find it |
| --- | --- |
| `VITE_FIREBASE_API_KEY` | Firebase Console > Project settings > Your apps > Web app |
| `VITE_FIREBASE_AUTH_DOMAIN` | same place |
| `VITE_FIREBASE_PROJECT_ID` | same place |
| `VITE_FIREBASE_STORAGE_BUCKET` | same place |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | same place |
| `VITE_FIREBASE_APP_ID` | same place |

The real `.env` file is listed in `.gitignore`. Never commit it or include it in the submission ZIP.

## Firebase configuration

1. Create a project in the [Firebase Console](https://console.firebase.google.com).
2. Add a **Web app** (`</>`) and copy its configuration into `.env`.
3. **Authentication > Sign-in method:** enable **Email/Password**.
4. **Authentication > Settings > Authorized domains:** add your deployed domain (the Firebase Hosting domain is added automatically).
5. **Firestore Database:** create a database (production mode).
6. Publish the security rules below (see "Firestore rules").

## Firestore rules

The rules live in `firestore.rules`. Publish them by pasting them into Firestore > Rules in the console, or with the Firebase CLI (`firebase deploy --only firestore:rules`). The file in the repository and the rules in the console must match exactly.

```
rules_version = '2';

service cloud.firestore {
  match /databases/{database}/documents {

    // Signed in, email verified, and the email belongs to an allowed domain:
    // ac.bd (or any subdomain such as iiuc.ac.bd) or gmail.com.
    function isVerifiedInstitutionalUser() {
      return request.auth != null
        && request.auth.token.email_verified == true
        && request.auth.token.email.lower().matches('.*@(([a-z0-9-]+[.])*ac[.]bd|gmail[.]com)');
    }

    function isOwner() {
      return resource.data.userId == request.auth.uid;
    }

    // A note has exactly four fields with the expected types.
    function hasValidShape(data) {
      return data.keys().hasOnly(['title', 'content', 'userId', 'createdAt'])
        && data.keys().hasAll(['title', 'content', 'userId', 'createdAt'])
        && data.title is string && data.title.size() > 0 && data.title.size() <= 120
        && data.content is string && data.content.size() <= 5000
        && data.userId is string
        && data.createdAt is timestamp;
    }

    match /notes/{noteId} {
      allow read: if isVerifiedInstitutionalUser() && isOwner();

      allow create: if isVerifiedInstitutionalUser()
        && hasValidShape(request.resource.data)
        && request.resource.data.userId == request.auth.uid
        && request.resource.data.createdAt == request.time;

      allow update: if isVerifiedInstitutionalUser()
        && isOwner()
        && hasValidShape(request.resource.data)
        && request.resource.data.userId == resource.data.userId
        && request.resource.data.createdAt == resource.data.createdAt;

      allow delete: if isVerifiedInstitutionalUser() && isOwner();
    }

    // Everything else is denied.
    match /{document=**} {
      allow read, write: if false;
    }
  }
}
```

How they map to the requirements:

- **Authentication:** `request.auth != null`
- **Verified email:** `request.auth.token.email_verified == true`
- **Domain:** the token email must end in `@ac.bd` (or a subdomain of it) or `@gmail.com`
- **Ownership:** read, update and delete need `resource.data.userId == request.auth.uid`; create needs `userId == request.auth.uid`
- **Shape:** notes may contain only `title`, `content`, `userId`, `createdAt`, and `userId` and `createdAt` cannot be changed on update
- All other paths are denied

## Deployment (Firebase Hosting)

`firebase.json` already rewrites every path to `index.html`, so routes such as `/notes` keep working on refresh.

```bash
npm install -g firebase-tools
firebase login
firebase init hosting        # choose your project; keep "dist" as the public directory;
                             # answer "No" to overwriting firebase.json and index.html
npm run build                # uses the values from your local .env
firebase deploy              # deploys hosting and firestore rules
```

After deploying, test the live site: register, verify the email, sign in, refresh the page, report/edit/comment on/delete a bug, sign out, then try opening `/notes` directly.

## Project structure

```
src/
  components/      Layout, PageHeading, SummaryCard, NoteForm, NoteItem, Badge, Select, ProtectedRoute
  components/ui/   ShadCN/ui components (button, card, input, label, textarea, alert, dialog)
  context/         AuthContext (auth state, register, login, sign-out, verification)
  hooks/           useNotes (live Firestore listener and CRUD helpers)
  lib/             firebase.js, validators.js, authErrors.js, bugs.js, format.js, utils.js
  pages/           Home, Login, Register, Dashboard, Notes, NotFound
firestore.rules    Firestore Security Rules
firebase.json      Hosting rewrite + rules path
.env.example       Placeholder environment variables
```

## Security notes

- Every bug belongs to one account and is private to it; the app has no shared team workspace (the rules allow owner-only access).
- Passwords and tokens are never written to Firestore or `localStorage`; Firebase Authentication manages the session.
- The email-domain check runs in the interface and again in the Firestore rules.
- No Firebase secrets or real `.env` file are committed.
