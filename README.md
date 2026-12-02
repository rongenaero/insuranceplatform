# GA Insurance Claims — clickable mockup

A clickable UI mockup of the **Insurance Claims** space in GA Pegasus. It is built for two groups:

- **GA Support**, who raise insurance requests and work on claims, and
- **IFFCO-Tokio claims executives**, who review, survey, approve and pay.

It covers **non-IFFCO insurance claims only**. All data is sample data held in the browser. Refreshing the page resets it, and nothing is saved anywhere.

## Run it

You don't need to build or install anything.

- **Locally:** open `index.html` in a browser, or serve the folder with a static server (for example `npx serve .`).
- **GitHub Pages:** push this repo to GitHub. Under **Settings → Pages → Build and deployment**, set **Source** to **GitHub Actions**. The workflow in `.github/workflows/pages.yml` then publishes the mockup on every push to `main`. If you'd rather not use the workflow, choose **Deploy from a branch**, pick `main` and `/ (root)` instead.

## What to try

1. Use **View as** (top right) to switch between **GA Support** and **IFFCO-Tokio**. This switch exists only in the mockup; in the real product, each user sees only their own role.
2. **Open claims** shows six stage cards. Click a card to expand its claims, then click a claim to open the side panel.
3. Tabs filter the cards: *Needs my action*, *Waiting on the other side*, *Queries*, *Over 30 days*, *All open*.
4. In a claim's side panel:
   - The **Next action** card shows whose turn it is. The owning side gets action buttons; the other side gets **Nudge**.
   - **Conversation** replaces email. GA can post *internal notes*, which IFFCO-Tokio never sees.
   - **Documents** has three groups: auto-collected from Pegasus, added by GA, added by IFFCO-Tokio.
   - **History** shows earlier claims on the same drone and customer.
5. **Closed claims** lists paid and rejected claims.

## Claim flow

| Stage | Owner | Leaves the stage when |
|---|---|---|
| Request for insurance | IFFCO-Tokio | IFFCO-Tokio accepts the request (or raises a query, which hands it back to GA) |
| Survey | IFFCO-Tokio | A surveyor is assigned and the survey report is uploaded |
| Approval | IFFCO-Tokio | The claim is approved (or rejected, which closes it) |
| Repair | GA | GA marks the repair complete |
| Final invoice | GA | GA generates the final invoice |
| Settlement | IFFCO-Tokio, then GA | IFFCO-Tokio pays the customer 75%, then the customer pays GA 100%, which closes the claim |

- A **query** can be raised in Request for insurance, Survey or Approval. It hands the claim back to GA without changing its stage.
- A claim is created when support moves a Pegasus ticket to insurance. **Customer details, crash/incident RCA, and flight logs & media** are attached automatically from the ticket.
- **Age** counts days since the insurance request. It turns amber after 15 days and red after 30.

## Code layout

```
index.html          page shell
src/styles.css      all styles (Pegasus colours as CSS variables at the top)
src/app.js          sample data, claim rules, rendering, event handling
```

`src/app.js` is plain JavaScript with no dependencies:

- `seed()` holds the sample data.
- `owner()`, `nextText()` and `actionsFor()` hold the business rules (whose turn it is, and which actions each side gets).
- The `view*()` functions render HTML strings.

When this moves into Pegasus, these rules carry over into the real backend, and the views map to components.
