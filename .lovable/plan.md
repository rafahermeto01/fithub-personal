

## Plan: Update translate-exercises with new complete dictionary

### What changes

**1. Edge Function `supabase/functions/translate-exercises/index.ts`**
- Replace the entire file with the new dictionary provided by the user (300+ entries covering Alongamentos, Band, Barbell, Bosu Ball, Cable, Dumbbell, Kettlebell, Landmine, Machine, Medicine Ball, Plate, Smith Machine, TRX, Vitruvian, Yoga, and Outros)
- Remove the WORD_MAP and partial-match logic — the new function only does exact match or `[REVISAR]`
- Keep the same batch processing (50 per invocation) and `Promise.all` parallel updates
- Keep the same response format with `remaining` count for client-side loop
- First reset all existing `[REVISAR]` entries to NULL so they get re-processed with the new dictionary

**2. Run the function automatically**
- After deploying, invoke the function via `supabase--curl_edge_functions` in a loop until `remaining === 0`

**3. No frontend changes needed**
- The existing display logic already handles the three states correctly:
  - `name_pt` valid → show as primary name
  - `name_pt` starts with `[REVISAR]` → show English name (already handled in ExerciseLibraryPage and ExerciseForm)
  - `name_pt` is NULL → show English name
- The ExerciseTranslationManager already shows review badges and allows manual editing

### Technical details

The Edge Function will:
1. On first call, reset all `[REVISAR]` entries to NULL (so old partial matches get re-evaluated with new exact dictionary)
2. Fetch 50 exercises where `name_pt IS NULL`
3. For each: normalize name to lowercase, try exact match in TRANSLATIONS, else mark `[REVISAR]`
4. Parallel update via `Promise.all`
5. Return `{ exact_matches, needs_review, total_processed, remaining }`

The function will accept an optional `reset` parameter in the request body to trigger the NULL reset of `[REVISAR]` entries before processing.

