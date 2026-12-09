# MedMatch

Landing page for MedMatch, a platform that connects high school students with doctors who have already agreed to host them for shadowing.

Built by Arul Maari and Kyle Li for Honors Entrepreneurship 1.

## Files

```
index.html    the whole page, section by section
styles.css    all the styling, tokens at the top
script.js     form toggle, form submit, chart animation
```

No build step, no npm, no framework. Open `index.html` in a browser and it works.

## Running it locally

Double click `index.html`, or if you want a real local server:

```
python3 -m http.server 8000
```

Then go to http://localhost:8000

## Changing things

Colors, fonts and spacing are all variables at the top of `styles.css` under `:root`. Change one value there and it updates across the whole page.

Each section in `index.html` has an HTML comment above it saying what it is, so search for `<!-- pricing -->` to find the pricing block.

## Putting it online

GitHub Pages, free:

1. Push this to a GitHub repo
2. Repo Settings, then Pages
3. Source: Deploy from a branch, branch `main`, folder `/ (root)`
4. Save, wait a minute, and the link shows up on that page

## Before we collect real signups

The form currently saves to the browser and nothing leaves it. To actually capture emails, make a free form at formspree.io and follow the TODO comment in `script.js`. It is a five line change.

To see what got entered during a demo, open the browser console and run:

```
JSON.parse(localStorage.getItem('medmatch_signups'))
```

## Still to do

- Wire the form to a real backend
- Add the doctor profile page
- Swap the sample match card for a real one once we have our first placement
