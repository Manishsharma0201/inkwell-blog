# Inkwell

A members-only journal built with React, Redux Toolkit, React Router and Appwrite. Writers can preview posts, save drafts and publish. Readers can filter by hashtags, bookmark stories and return to recent reads.

![Inkwell sign-in with the landscape illustration](docs/sign-in.png)

## Run locally

Use Node 22 or 24 and npm. Keep an existing working .env file. For a new checkout, copy .env.example to .env and supply the five Appwrite client settings. Never put server secrets in VITE_ variables.

```sh
npm ci
npm run dev
```

Add the local and deployed hostnames as web platforms in Appwrite. Set VITE_TINYMCE_API_KEY to your Tiny Cloud browser key for rich editing and allow your domain in Tiny Cloud. Without that key the editor supports HTML and text with a sanitized preview.

## Data and access

The existing documents use title, content, featuredImage, status and userId. Status is active for published stories and inactive for drafts. Use string attributes with room for HTML and index status and userId for filtering. Keep document IDs stable because they are used in links. New posts use generated IDs.

- Enable document security and file security. Allow signed-in users to create documents and files. Avoid broad read, update or delete grants on the collection and bucket. Appwrite combines parent grants with individual grants.
- The app requests author-only draft access, member read access for published content and author-only writes. Review legacy documents and covers separately. Client route guards cannot revoke public permissions.
- Check with two accounts and a signed-out browser before deployment. A reader should be able to view published work but never another writer's drafts or edit controls.
- Browser storage keeps theme preferences and account-specific bookmarks, recent IDs and draft text. Unsaved cover files must be selected again. Local copies remain on this device after sign-out and are unsuitable for sensitive text on a shared machine.

## Frontend design

Redux holds session identity. Protected routes mount after account verification. URL parameters track search, tags, sort order, layout and page. The feed loads Appwrite batches of 100 and filters locally for a small publication. Move full-text search and pagination to the service for larger catalogs. Include hashtags such as #react in article text to enable topic filtering and related posts.

The dashboard groups published stories by creation month. Writing statistics are calculated from the signed-in author's documents. Draft recovery is local until the author explicitly saves to Appwrite.

## Checks

```sh
npm run lint
npm run build
```

Run the browser smoke test with Python Playwright and a separate test build. It intercepts Appwrite calls in Chromium and needs no live account.

```sh
python -m pip install playwright
python -m playwright install chromium
npm run build -- --mode test
npm run preview -- --port 4173
# In another terminal
python tests/smoke.py
```

Set CHROMIUM to a system Chromium executable if needed. Rebuild with npm run build before deploying. Publish dist with a fallback to index.html for browser routes.
