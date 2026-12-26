# Corner yearbook

The 2026 edition is a private local preview. The public site has no yearbook invitation or page until the publication steps below are deliberately completed.

## Preview locally

From the canonical website checkout, run npm run yearbook:preview. Open http://127.0.0.1:4174/ and use Ctrl+C to stop the server. The command rebuilds the preview from the published Sanity articles and yearbook/editorial-2026.json. The output is in the sibling yearbook-preview/2026 directory. The server binds to the loopback address and sends noindex headers.

The guided player supports Next, Previous, arrow keys, Escape and horizontal swipes. Explore the chapters to browse the original covers and story links. The closing card can be downloaded locally. Motion follows the visitor’s reduced-motion preference.

Edit yearbook/editorial-2026.json to revise the local copy, captions and note. Run npm run yearbook:build-preview to rebuild without starting another server. The running server reads the updated files. Dates, counts and category membership come from published articles. Undated articles are excluded. Articles with other categories appear under More stories.

## Writing Desk editing

The local Studio schema includes Yearbook · Editions. It becomes available in the hosted Writing Desk after the website code is deployed. No yearbook document has been created or published by the preview build.

After deploying the schema, create one Yearbook edition per year. Enter the year, title, introduction, chapter text, captions matched by article slug, personal note and closing. Keep Include in public build off while reviewing. To seed the 2026 copy as an unpublished Sanity draft, run node yearbook/seed-draft.mjs 2026 from the checkout while signed in to the Sanity CLI. The command refuses to overwrite an existing draft or published edition. It writes only a draft and does not publish.

To preview the latest Studio draft locally, run npm run yearbook:preview -- --draft --year=2026. This uses the local Sanity CLI session to read drafts on the server. Credentials are never sent to the browser. Use --cms to read the published edition instead. The preview requires a single edition for the selected year.

## Launch after editorial approval

Review all titles, covers, captions and the personal note. Publish the approved edition in Sanity with Include in public build enabled. Set YEARBOOK_PUBLISH=true in the production deployment environment and rebuild. The build creates /year-in-review/2026.html, adds the latest enabled edition to the homepage and includes public editions in the sitemap. Vercel preview builds ignore the flag. Keep the flag unset or false until launch.

The normal website build excludes the yearbook when the flag is off. To withdraw an edition, disable it in Sanity, publish the change and rebuild. To withdraw all editions, turn off the environment flag and redeploy. Previously shared URLs will then return the site’s not-found page.

Run npm test and npm run build before deployment. The renderer is yearbook.mjs, the Studio schema is cms/yearbook-schema.js, and the responsive player and styles are in yearbook/. Preserve unrelated changes and never commit provider credentials or generated previews.

## Cover and Finesse Labs introduction

The cover and downloadable share card use a green and gold book design. The Finesse Labs chapter is a public-facing project introduction with editable timing, topics and status. The 2026 preview describes a possible 2027 launch, with no confirmed date. Toggle Show introduction in the edition to include or remove the chapter. Keep private comic episodes and character development out of the yearbook.

## Cover artwork

The supplied 2026 writer artwork is stored as yearbook/writer-cover-2026.jpg. It appears on the 2026 book cover and downloadable share card. The optimized JPEG retains the full composition. Other years do not reuse this artwork automatically.

The artwork includes a handwritten story count and theme count. Check these against the published archive before launch. Replace the JPEG with approved artwork and rebuild the preview if the counts change. Keep personal reference portraits outside the public repository.

## Optional yearbook sound

The 2026 edition uses an original instrumental composed for the Corner. The arrangement is generated from yearbook/compose-original.mjs during preview and production builds. It uses synthesized keys, bass and light percussion with no external recordings or samples.

Sound is off by default. Readers can start it from the hero or guided player and stop it with the same control. Playback pauses when the tab is hidden. The PNG share card is silent.

To render the audio independently, run node yearbook/compose-original.mjs <output-path.wav>. Change the score or mix in that file and rebuild the preview. Test with headphones and speakers before a new release.
