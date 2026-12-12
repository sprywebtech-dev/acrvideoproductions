# Editing the Website

Every change follows the same loop:

1. Edit a file (in VS Code, or directly on GitHub with the ✏️ pencil icon).
2. Preview locally with `npm run dev` (optional if editing on GitHub).
3. Commit and push to `main`.
4. Deploy: GitHub → **Actions → Build & Deploy → Run workflow** (about 1–2 minutes). Deploys are manual until
   automatic deploys are switched on (see DEPLOYMENT.md).

---

## Common changes

### Phone number, business name, stats, social links
`src/config/site.ts` → the `SITE` object. The phone number appears in the header, footer, buttons and schema; change
it once here. (It's also mentioned in the text of one FAQ answer in `src/data/faqs.ts` and the error message
in `src/scripts/forms.ts`: search the project for the old number.)

### Navigation menu and footer links
`src/config/site.ts` → `MAIN_NAV`, `FOOTER_SERVICES`, `FOOTER_RESOURCES`, `LEGAL_LINKS`.
Add `children: [...]` to a menu item to give it a dropdown.

### Page text
Open the page in `src/pages/`. The file name matches the URL (e.g. `/mediation-videos/` → `src/pages/mediation-videos.astro`).
Text sits between HTML tags. Change the words and keep the tags. Each section is labeled with a comment such as
`<!-- ORIGINAL: why effective -->`.

**Page title and meta description** are the `title` and `description` constants near the top of each page file.

> Astro gotcha: when a line ends with a closing tag like `</strong>` or `</a>` and the next line starts with a word,
> the space between them can be removed. Write `</strong>{' '}` at the end of the line, or keep both on one line.

### FAQs
`src/data/faqs.ts`. Each page has its own list (`DITL_FAQS`, `MEDIATION_FAQS`, …). Adding a question there adds
it to the page **and** to the Google FAQ schema automatically.

### Testimonials
`src/data/testimonials.ts`. Copy an entry, change the quote, name and firm.

### Services cards, process steps, case types
`src/data/services.ts`.

### YouTube videos
1. Add the video to `src/data/videos.ts` (id, title, description, upload date, duration).
2. Use it on a page: `<YouTube video={VIDEOS.myVideo} />`. Add `schema` to output Google video schema.

Videos only load when clicked, which keeps pages fast.

### Images
1. Put the image in `src/assets/images/` (JPG/PNG/WebP, at least 1200px wide if possible).
2. Import and use it in a page:
   ```astro
   ---
   import { Image } from 'astro:assets';
   import photo from '@/assets/images/my-photo.jpg';
   ---
   <Image src={photo} alt="Describe the image, including a keyword if natural" />
   ```
Astro resizes and converts it to WebP automatically. **Always write descriptive `alt` text.**

### The e-book popup
`src/components/popups/BoxOfficeVerdictPopup.astro`.
- `trigger="scroll:85"`: opens at 85% scroll depth. Change the number to adjust.
- `frequency={7}`: after a visitor closes it, it stays hidden for 7 days.
- To replace the PDF, overwrite `public/media/box-office-verdict.pdf` (keep the file name).
- To hide the popup on a page, pass `hideEbookPopup` to `<BaseLayout>`.

### Forms
- Fields, labels, button text, success messages: `src/components/forms/ContactForm.astro`.
- Who receives leads: the `FORM_RECIPIENTS` GitHub secret (see DEPLOYMENT.md). It's kept out of the code because the repo is public.
- All submissions are also saved on the server in `private/form-submissions.csv` (open in Excel).

### Colors and fonts
`src/styles/global.css` → the `:root` block at the top (`--navy-*`, `--gold-*`, `--font-serif`, `--font-sans`).

### Analytics (Google Analytics 4 / Search Console)
`src/components/seo/Analytics.astro`: paste your IDs into the three constants. Form submissions automatically send
a `generate_lead` event and e-book downloads send `file_download`.

---

## Adding a blog post

1. Create `src/content/blog/your-post-url.md`. The file name becomes `/blog/your-post-url/`.
2. Paste this at the top and fill it in:

   ```markdown
   ---
   title: "Keyword-First Title Under 60 Characters"
   description: "A 140–160 character summary that includes the keyword and a reason to click."
   pubDate: 2027-01-15
   keyword: "the main keyword"
   category: "Guides"
   faqs:            # optional; shows an FAQ block + FAQ schema
     - q: "Question?"
       a: "Answer."
   ---
   ```
3. Write the article in Markdown underneath. Use `## Heading` for sections (the title is already the H1).
   Link to service pages where relevant, e.g. `[day in the life videos](/day-in-the-life-video-production-services/)`.
4. Add `draft: true` to hide a post until it's ready.

The post automatically appears on `/blog/`, in "Related Articles", in the sitemap, and gets Article schema.

## Adding a new page

1. Copy an existing page in `src/pages/` (e.g. `wrongful-death-videos.astro`) and rename it. The file name is the URL.
2. Update `path`, `title`, `description`, the `breadcrumbs`, `hero`, and `schema` at the top.
3. Build the content from the section components (`Split`, `FAQ`, `CTABanner`, `ServicesGrid`, …).
4. Add it to the menu or footer in `src/config/site.ts`.
