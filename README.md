# Roberts Markland LLP website

A fast static rebuild of robertsmarkland.com. No WordPress, no plugins, no database. Every page from the old site is here at the same web address, so search rankings and old links carry over.

## What's in this folder

- `dist/` the finished website, ready to upload. This is all a host needs.
- `content/` the words and settings. `site.json` holds offices, phone numbers, navigation, attorneys, results and home page text. `wp.json` holds all migrated pages and blog posts. `captures/` holds the attorney bios and other hand-built pages.
- `templates/` page layouts.
- `static/` styles, script, fonts and images.
- `functions/api/contact.js` the contact form handler (Cloudflare Pages Function).
- `build.py` rebuilds `dist/` after any edit: `pip install jinja2 markdown beautifulsoup4 pillow` once, then `python3 build.py`.

## Put it live on Cloudflare Pages

1. In Cloudflare, go to Workers & Pages, Create, Pages, and either connect a GitHub repo containing this folder or choose Direct Upload.
2. Direct Upload: upload the `dist` folder. The contact form needs the `functions` folder too, so the better route is a GitHub repo, with build command `python3 build.py` and output directory `dist`.
3. Add the custom domain robertsmarkland.com under the project's Custom domains tab. Cloudflare walks through the DNS change.
4. Set these environment variables under Settings, Environment variables, so the contact form emails leads:
   - `RESEND_API_KEY` from resend.com (free tier covers this volume)
   - `CONTACT_TO` the intake inbox, for example intake@robertsmarkland.com
   - `CONTACT_FROM` a sender on a domain verified in Resend, for example `Website <web@robertsmarkland.com>`
   - `TURNSTILE_SECRET` optional spam protection
5. After launch, submit `https://robertsmarkland.com/sitemap.xml` in Google Search Console.

Do not cancel the old host until DNS has switched and the form has been tested.

## Redirects and headers

- `dist/_redirects` sends retired WordPress addresses (thank-you pages, test pages, `/meet-our-attorneys/`, `/our-results/`, old image paths and links that were already broken on the old site) to the right new pages.
- `dist/_headers` adds security headers and long caching for fonts, styles and images.

## Compliance built in

- "Attorney Advertising" label and the name and address of the attorney responsible for content in every footer (Texas Rule 7.02(a), California Rule 7.2(c)).
- Contingency fee statement paired with a court costs and expenses disclosure wherever "no fee unless we win" appears.
- Prior-results disclaimers next to every results section, and the Texas "results are extraordinary" disclaimer on the Results page.
- Testimonial disclaimer next to every testimonial.
- No attorney-client relationship notice, on the form and in the footer.
- Text message consent is a separate, unticked checkbox with opt-out wording, and is not required to submit the form.
- Privacy Policy and Disclaimer carried over in full; new Accessibility Statement page.
- Built for WCAG 2.1 AA: keyboard navigation, skip link, labeled form fields, color contrast, reduced-motion support.
- YouTube videos load only when clicked, using YouTube's privacy-enhanced mode, so no third-party cookies load on page view.
