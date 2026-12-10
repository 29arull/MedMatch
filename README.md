# MedMatch

Website for MedMatch, a platform that connects high school students with doctors who have already agreed to host them for shadowing.

Built by Arul Maari and Kyle Li for Honors Entrepreneurship 1.

Live at https://29arull.github.io/MedMatch/

## Files

```
index.html     landing page
doctors.html   browse doctors and request a match
styles.css     all styling for both pages, tokens at the top
script.js      shared behavior, loaded on both pages
doctors.js     the doctor list plus the browse and modal logic
```

No build step, no npm, no framework. Open `index.html` in a browser and it works.

## Running it locally

Double click `index.html`, or if you want a real local server:

```
python3 -m http.server 8000
```

Then go to http://localhost:8000

## Changing things

**Colors, fonts, spacing** are variables at the top of `styles.css` under `:root`. Change one value and it updates across both pages.

**The doctor list** is the `DOCTORS` array at the top of `doctors.js`. Add, remove or edit entries there and the browse page, the filters and the specialty chips all update themselves. Keep the same keys:

```
id, name, specialty, practice, city, minAge, hours, days, spots, when, blurb
```

`days` is how many days until the next opening. `spots` is how many students they can take. Zero spots shows as waitlist.

**Sections** in the HTML each have a comment above them, so search for `<!-- pricing -->` to find the pricing block.

## Important

The doctors on `doctors.html` are made up sample data for our demo. The page says so in a banner. Swap in real physicians once we have signed them, and take the banner out at that point.

Nothing on either page actually sends anywhere. The signup form and the match request both save to the browser only.

To see what people entered during a demo, open the browser console and run:

```
JSON.parse(localStorage.getItem('medmatch_signups'))
JSON.parse(localStorage.getItem('medmatch_requests'))
```

## Before we collect real signups

Make a free form at formspree.io and follow the TODO comment in `script.js`. It is a five line change. Do the same in the submit handler in `doctors.js`.

## Deploying

Already on GitHub Pages. Push to `main` and it redeploys in a minute or two. Hard refresh when you check or you will see the cached old version.

## Still to do

- Wire both forms to a real backend
- Replace sample doctors with the real roster
- Individual doctor profile pages
- A student view showing request status
