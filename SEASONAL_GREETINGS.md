# Seasonal greetings

The Writing Desk manages one reusable seasonal ribbon for the public site. It is off until a published configuration enables it within its date range. The ribbon appears below the green header on pages that use the shared site layout. The seller workspace and Sanity Studio have their own layouts.

## Configure a greeting

1. Open https://khaleelscorner.vercel.app/admin and sign in to Sanity.
2. Select **Seasonal greeting · Configure** in the writing desk.
3. Enter the ribbon message and select the start and end dates. Both dates are inclusive and use Africa/Lagos time.
4. Enter six-digit hex colours such as `#173D32`, `#FAF7F0` and `#D4B272`. The site adjusts text colour if the contrast is below 4.5:1.
5. Choose a symbol and animation. Options include no animation, gentle sparkles, light snowfall and floating confetti.
6. Optionally enable the greeting card and write its message. Visitors open it using the ribbon button.
7. Leave visitor dismissal on if readers should be able to hide the ribbon on their device.
8. Turn on **Enable seasonal greeting** and publish the document. Draft changes remain private.

For a future celebration, edit the same configuration and publish the new dates and message. Only one campaign is active at a time. Keep a copy of past messages separately if you want an archive.

## Switch it off

Turn off **Enable seasonal greeting** and publish. The end date also hides the ribbon automatically after that day. The site caches the published settings for up to five minutes per browser, and the public Sanity CDN can add a short delay. Reload after the cache expires to verify. Dismissal is stored in the visitor's browser for the current published revision.

## Examples

Use “Compliments of the season” with a gift symbol and sparkles, “Eid Mubarak” with a moon and no animation, or a birthday message with confetti. Avoid placing essential information only in the animation. Animations continue while the ribbon is visible. Visitors can pause or resume them using the ribbon control. The choice is saved in their browser. Visitors who request reduced motion see the ribbon without animated decoration.

## Development and recovery

Run `npm --prefix cms ci` to install the locked Studio dependencies, then `npm test` and `npm run build` from the production checkout. The public browser reads only the published Sanity document with ID `seasonalExperience`. No write token is sent to the browser. If settings cannot be fetched after the cache expires, the ribbon is hidden.

The source files are `cms/seasonal-schema.js`, `assets/seasonal.js`, `assets/seasonal-core.mjs` and `assets/seasonal.css`. The shared page template in `build.mjs` loads them. Update `verify-seasonal.mjs` when changing scheduling or colour behaviour. The Sanity project and dataset in the browser endpoint must match `site-config.json` and the Studio configuration.
