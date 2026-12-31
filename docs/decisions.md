# Decision log

December 30, 2026

| Decision | Why |
| --- | --- |
| Read release notes as well as the help articles | The tracker was rebuilt in October 2026. The help article alone wouldn't show whether newer features closed the gap. |
| Lead with employer status beside personal stage | Other public challenge entries already cover next steps and reminders. The mismatch between the two statuses is the part this version focuses on. |
| Details open in a panel on the right | Handshake's Filters open the same way, and the table stays in view. |
| Save only the student's half of each row | The employer status can't be changed by accident because it is never saved. |
| "Other" lets students name the stage | The brief gave Adobe the stage "First-round interview", which wasn't in its own list of stages. A custom name solves that without adding an option for every case. |
| Fixed demo date | The brief's deadlines fall within one week. On the real clock, every sample row would soon be overdue. |
| Finished steps and rows with no deadline sort last, in both directions | Reversing the order shouldn't put rows with nothing due at the top. |
| Cancel discards at once, but Escape, X and clicking outside ask first | Cancel is deliberate. The others are easy to hit by accident. |
| Checking off a step saves right away and offers Undo | Opening a form to check a box is too much work. |
| Kept the Declined tab empty | It shows the empty state without needing extra controls. |
| No plugins, UI kit or state library | React state and a native `<dialog>` cover it. Fewer dependencies are easier to explain. |

## Problems found while testing

| Problem | Fix |
| --- | --- |
| Production build showed Times instead of Archivo | Wrote the font properties separately and added a test |
| Row borders were 1px out of line under Company | Moved the flex layout from the table cell to an element inside it |
| Status sat on its own line on phones | Gave it a fixed place in the phone grid |
| Label and page title wrapped on phones | Stopped them wrapping and hid the bell icon at that size |
| Test selectors matched buttons behind the open panel | Limited them to the dialog |
| Keeping deadlines on one line pushed the page 7px too wide at 1024px | Gave the deadline column more room at that size |
