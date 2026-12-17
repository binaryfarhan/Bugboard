# AI-Assisted Development Log

> Fill in the parts marked **[Your turn]** in your own words before submitting. You are expected to understand and be able to explain every file.

## 1. Task understanding

The assignment asks for a React SPA (Vite, React Router, ShadCN/ui) that is then connected to Firebase. Only users with a verified email may enter `/dashboard` and `/notes`. The assignment specifies `@ac.bd` addresses; in this version I also allowed `@gmail.com` addresses, which is a deliberate change to the stated rule. Notes are stored in one Firestore collection, `notes`, with `title`, `content`, `userId` and `createdAt`, and each user may only touch their own documents. Security rules, environment variables, a README and deployment are also required. I chose a real-life scenario, BugBoard (a lightweight bug tracker for small teams), in place of the "Campus Workspace" scenario; every other technical requirement stayed the same. Because the assignment fixes one `notes` collection with four fields and owner-only access, a bug report is stored as a note: the bug title is `title` and the status, priority, assignee, description and comments are kept as JSON inside `content`.

## 2. AI assistance used

- Claude generated the first version of the project structure, components, routing, auth context, Firestore hook, security rules, README and this log's draft.
- The ShadCN/ui components were written by hand in the standard ShadCN style (Radix primitives + Tailwind + `cva`) because the CLI could not be run in the generation environment. They can be regenerated with `npx shadcn@latest add <component>` if preferred.
- **[Your turn]** Note anything you asked AI for yourself (debugging, explanations, changes).

## 3. Implementation decisions

- **Domain check in two places:** `isInstitutionalEmail()` in the UI and a regex in the Firestore rules, so the rule still holds if someone bypasses the interface. Both allow `ac.bd` (and its subdomains) and `gmail.com`.
- **Widened email policy:** I extended the allowed domains beyond `@ac.bd` by changing `src/lib/validators.js` and the domain line in `firestore.rules`. Email verification remains compulsory for every domain. The repository's `firestore.rules` and the rules published in the Firebase Console are kept identical.
- **Verification flow:** registration sends the email and signs the user out. At login, an unverified user stays signed in only long enough to see a panel with "I have verified my email", "Resend" and "Sign out". `ProtectedRoute` never lets them through.
- **Session persistence:** `AuthContext` waits for `onAuthStateChanged` (`loading` flag) before deciding to redirect, so a refresh does not sign out a valid user.
- **Bug data in `content`:** `src/lib/bugs.js` serializes and parses the JSON, so no extra Firestore fields or collections are needed. Attachments are not implemented (they need Firebase Storage, which the assignment does not include); users paste links in the description instead.
- **Notes query:** `where("userId", "==", uid)` and client-side sorting by `createdAt`, which avoids needing a composite Firestore index.
- **Rules:** create requires `createdAt == request.time` (the app uses `serverTimestamp()`); update cannot change `userId` or `createdAt`; any extra field is rejected.
- **Hosting:** Firebase Hosting with a catch-all rewrite so deep links work after deployment.

## 4. Testing performed

Local production build (`npm run build`) completes without errors. Tick each item after you test it on the **deployed** site:

- [ ] Register with a disallowed domain (for example `yahoo.com`) is rejected
- [ ] Register with an `@ac.bd` or `@gmail.com` email sends a verification email
- [ ] Login before verification is blocked and offers "Resend"
- [ ] Login after verification opens `/dashboard`
- [ ] Refreshing `/dashboard` and `/notes` keeps the user signed in
- [ ] Report, edit, change status, comment on and delete a bug
- [ ] A second account cannot see the first account's notes
- [ ] Sign out, then open `/notes` directly: redirected to `/login`
- [ ] Deep link to an unknown path shows the not-found page

## 5. One error investigated and fixed

**Problem:** my first version of `refreshUser()` (used by the "I have verified my email" button) called `auth.currentUser.reload()` and then tried to re-render by copying the Firebase `User` object into a new object. That is fragile: Firebase's `reload()` updates the *same* user object in place, so React sees no change, and a copied object loses the SDK's internal state.

**Investigation:** reading the Firebase documentation for `reload()` showed it mutates `currentUser.emailVerified` rather than creating a new object.

**Fix:** keep the single user object, force a fresh ID token with `getIdToken(true)` (so Firestore rules see `email_verified == true`), and trigger a re-render with a small counter in state. `isAllowed` is computed on every render from the live `emailVerified` value.

## 6. Personal reflection

**[Your turn]** Write 3 to 5 sentences: what you learned, what was hardest, and what you would improve.
