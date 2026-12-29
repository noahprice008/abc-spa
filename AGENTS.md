<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

## ELEVEX rules shared by every site

- The bundle, locked 27 Dec 2026: any two or more ELEVEX products (digital office, app, website, social media, SpaFlow) are 20% off, all of them, build fee and monthly. Three or more stay at 20%. English site and emails only, because the other products are sold in English. SpaFlow is paid by itself, so a bundle is one combined order sent from the n8n workflow "ELEVEX Bundles: one order for several products".
- GBP prices equal the other ELEVEX products. Change them together with the n8n checkout.

## Sample data (29 Dec 2026)

- `buildSeedState` in `src/lib/spa-store.ts` fills the demo from two weeks back to twenty weeks ahead of today. A returning guest gets newer weeks added after the ones they have (`extendSampleData`), and what they did stays.
- Sample names must also be in every language file (`he-dictionary.ts`, `demo-locales`).
