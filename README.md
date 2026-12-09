# Kristýna Kramer – personal website

Static site built with [Jekyll](https://jekyllrb.com/) (`~> 4.4`) and published with GitHub Pages at <https://kristynakramer.github.io>.
Languages: English (site root), German (`/de/`), Italian (`/it/`), Czech (`/cs/`).

## Run locally

```
bundle install
bundle exec jekyll serve
```

Open <http://localhost:4000>. The generated `_site/` folder is not tracked in git (see `.gitignore`); GitHub builds the site itself.
Use the local server, not a double-clicked file: the timeline CV loads its data with `fetch`, which does not work from `file://`.

## Structure

| Path | Purpose |
|---|---|
| `index.html`, `de/index.html`, `it/index.html`, `cs/index.html` | Landing pages. Stand-alone (styled by `assets/landing.css`), they do not use the layout. |
| `cv-home`, `data-home`, `data-portfolio`, `data-certificates`, `math-home`, `math-research`, `math-teaching`, `blog-home` (`.html`) | Main pages. The English ones are in the root, translations in the language folders (same file names). |
| `Blog/` | Blog posts (each in the language it was written in) and their photos/graphs. Listed on `blog-home`. |
| `Portfolio/` | Data projects: Jupyter exports, plots and images. Listed on `data-portfolio`. |
| `Photos/` | Photos used on the pages. |
| `Documents/` | CV PDFs, certificate images and the timeline CSVs. |
| `_layouts/default.html` | Page layout: menus (desktop and mobile), language switcher, visitor counter. |
| `_includes/` | Language switcher and URL helpers. |
| `_data/` | `languages.yml` (languages offered), `nav.yml` (menu labels per language), `translated.yml` (which pages exist in which language). |
| `assets/` | `lang-switcher.js`, `lang-pref.js` (remembers the visitor's language), `timeline.js` and `timeline.css` (timeline CV), `landing.css` (styles of the four landing pages), flag icons. |
| `style.css` | Main stylesheet. Colors: maroon `#550000`, beige `#fbd990`. |

## Translations

- A translated page lives in `<code>/` and has `lang: <code>` in its front matter.
- A page counts as translated only if it is listed for that language in `_data/translated.yml`. Menu and language links to unlisted pages fall back to the English page (or to the language's landing page).
- Blog posts and portfolio projects exist in one language only. On these pages the menu follows the language the visitor chose last.

### Adding a language

1. Add it to `_data/languages.yml` (code, name, flag file in `assets/flags/`).
2. Add its menu labels to `_data/nav.yml`.
3. Add its page list to `_data/translated.yml`.
4. Create the folder with the translated pages (copy an existing language folder) and `Documents/timeline-<code>.csv`.

## Timeline CV

Data come from `Documents/timeline*.csv` (one file per language, set in each `cv-home.html`).
Columns: `color,start,end,category,title,short description,longdescription`.

- `category`: `E` (education, left) or `W` (work, right).
- `start`, `end`: `YYYY-MM`; `end` may be `present`.
- `color`: `Burgundy`, `Orange`, `Brown`, `Teal`, `Indigo` or `Green` (defined in `assets/timeline.css`).
- `longdescription`: shown when a box is clicked. A blank line starts a new paragraph. Allowed HTML: `<b>`, `<i>`, `<em>`, `<strong>`, `<br>` and links with `https://` or `mailto:`.

## Portfolio notebooks

`Portfolio/Transformations/transform_notebook.py` converts a Jupyter HTML export into a page for this site (front matter, scoped styles, fixed table-of-contents links):

```
python transform_notebook.py export.html output.html "Data | Portfolio"
```

If a notebook heading changes, update `TOC_FIXES` in the script.
