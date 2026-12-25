---
name: verify
description: Check that the unicorn game still works after a change. Use before saying any game change is done.
---

1. `npm install`, then `npm run build` so dist/ matches the source.
2. `SHOTS=/tmp/shots npm test` (create the folder first): both pages must say ok.
   Set `CHROME` to a local browser path if Playwright has none.
3. Look at the screenshots. For a visual change, also screenshot the thing you changed.
4. A headless browser can't judge sound, frame rate or whether a young child finds it
   easy. Finish by giving a play-test list of up to five things to try on an iPad or laptop.
