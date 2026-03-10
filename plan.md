# Optimization Plan for Adding Landing Page

The current implementation of `handleAddLandingPage` waits for a synchronous SEO analysis (via `createLandingPage` -> `performSEOAnalysis`) which takes >8 seconds. To optimize this, we will decouple the database insertion from the SEO analysis.

## Goals
1. Make the "Add Landing Page" operation return almost instantly (<1s).
2. Perform the SEO analysis asynchronously in the background.
3. Update the UI with the analysis results once completed.
4. Maintain existing layout and functionality.

## Proposed Changes

### 1. Update `app/actions/landing-page.ts`

- **Modify `createLandingPage`**:
    - Remove the `await performSEOAnalysis(url)` call.
    - Set `analysis_status` to `'pending'` by default.
    - Keep all validation logic (schema, limits, domain ownership).
    - Return the created landing page immediately.

- **Add `startAnalysis` action**:
    - New server action that takes `landingPageId`.
    - Fetches the landing page to get the URL.
    - Calls the internal `performSEOAnalysis(url)`.
    - Updates the landing page record in the database with the analysis results and sets `analysis_status` to `'completed'`.
    - Returns the updated landing page.
    - Revalidates the project path.

### 2. Update `app/client/projects/[id]/project-details-client.tsx`

- **Modify `handleAddLandingPage`**:
    - Call the optimized `createLandingPage`.
    - Upon success:
        - Immediately update the `landingPages` state with the new page (showing "Pending" status).
        - Close the dialog and reset form fields.
        - Show a toast "Landing page added. Analyzing SEO...".
        - **Asynchronously** call `startAnalysis(newPage.id)`.
    - When `startAnalysis` completes:
        - Update the `landingPages` state again with the fully analyzed page data.
        - Show a success toast "SEO analysis completed".
    - Handle errors gracefully for both steps.

## Verification
- Add a landing page and verify the dialog closes immediately.
- Verify the new row appears with "Pending" status (or equivalent indicator).
- Verify that after a few seconds, the row updates with SEO score and data.
- Ensure no regressions in validation or error handling.
