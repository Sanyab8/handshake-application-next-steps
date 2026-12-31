# Application Next Steps

A prototype that adds personal stages, next steps, deadlines and private notes to Handshake's My jobs tracker.

**Live:** https://sanyab8.github.io/handshake-application-next-steps/

This is a student project for the Handshake Prototype Challenge. All applications, people and messages are made up. It isn't connected to Handshake.

![My jobs with employer status and personal stage side by side](docs/my-jobs.png)

## The problem

My jobs shows one status per application, and it comes from the employer. "Applied" can last for weeks while the student is really finishing a coding assessment or waiting on a recruiter call that was arranged by email.

I checked Handshake's own documentation on December 30, 2026:

- [Job Application Status](https://support.joinhandshake.com/hc/en-us/articles/360004149954-Job-Application-Status-in-Handshake) lists company, role, date updated, location and status. It lists nothing a student can set on an application.
- [Apply Externally](https://support.joinhandshake.com/hc/en-us/articles/360043604173-Jobs-Apply-Externally) says Handshake can't track activity on an employer's own site.
- The [November 6](https://updates.joinhandshake.com/announcements/handshake-student-product-updates-november-6-2026) and [December 18](https://updates.joinhandshake.com/announcements/handshake-student-product-updates-december-18-2026) release notes cover a combined tracker view, but no stages, next steps or notes.

## What it does

- Shows **Status** (from the employer) next to **My stage** (set by the student). Changing one never changes the other.
- Gives each application one next step, which can be checked off from the table.
- Sorts by deadline and marks what is overdue or due soon.
- Keeps private notes in the browser.

Try it: open Microsoft, change the stage, set a deadline, write a note, save, refresh, then check off the next step. To start over, use the MT menu and choose Reset demo data.

| Details panel | Phone |
| --- | --- |
| ![Details panel](docs/details.png) | ![Phone layout](docs/phone.png) |

## Run it

Needs Node 22 or later.

```sh
npm install
npm run dev
```

To run the browser tests:

```sh
npx playwright install chromium
npm test
```

## How the code is organized

| Folder | What's in it |
| --- | --- |
| `src/data` | Made-up applications and starting progress |
| `src/lib` | Storage, dates, filtering and sorting |
| `src/components` | Page shell, table, details panel, message bar |
| `src/screens` | The My jobs screen |

### One decision: two owners, two records

Each row joins two objects. `Application` holds what the employer controls and is read-only. `Progress` holds what the student controls, and it is the only thing written to localStorage. The rule "my stage never changes the employer's status" therefore doesn't rely on careful code in the form, because the saved data has no status field to change.

The cost is a small join each time the table renders. In a real product, the same split would let employer updates arrive without overwriting a student's notes.

## Working with AI

**Tools:** Claude (Opus 5.6) did the research, code, tests and first draft of this README. An AI chat assistant helped write the project brief.

**Rules I gave the agent**

- Check the feature gap in Handshake's documentation before building.
- Don't invent research, observations or test results.
- Never use real student data or connect to a Handshake account.
- Don't build beyond the feature described.
- Test in a real browser before calling anything finished.
- Keep the code simple enough for me to explain.

**One output that was changed:** The first stylesheet put the font shorthand and `font-stretch` in the same rule. It was valid as written, and 21 browser tests passed. But the build tool merged the two into invalid CSS, so the production page showed Times instead of the intended font. A screenshot caught it. The fix was to write the font properties separately and add a test that checks the font in the built page. Passing tests only covered what they had been told to look for.

More choices are in the [decision log](docs/decisions.md).

## Assumptions and limits

- The demo date is fixed at January 2, 2027, so sample deadlines look the same whenever someone opens it.
- Edits stay in one browser. A real version would save them to the student's account.
- Each application has one next step at a time, and there are no reminders.
- The layout follows public screenshots and documentation from 2026. Handshake may have changed since.
- Handshake's logo and licensed typeface are not included. The font is Archivo, and company marks are initials.
- Other pages in the navigation are shown for context and say so when selected.
