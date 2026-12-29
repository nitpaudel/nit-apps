# NitFit's band helper

A small door between NitFit and Garmin. The page can't hold Garmin's key (everyone can read the page), so the key passes through here.

- **It keeps nothing.** Connecting locks the key with a secret that only the helper knows. The locked piece, the pass, goes back to the phone
  and is sent along with every question. No database, no list of people, no log of what was asked.
- **It only reads**, and only from Garmin's Personal API, with the key of the person who asks.
- **It answers only NitFit's page**, and without a pass it answers nothing.

| File | What is in it |
| --- | --- |
| `api/band.js` | the one address, as Vercel wants it |
| `lib/helper.js` | the questions it takes and the answers it gives, written down at the top |
| `lib/pass.js` | locks and opens the pass |
| `lib/garmin.js` | Garmin's addresses |
| `lib/shape.js` | turns Garmin's answers into NitFit's day. What Garmin doesn't send is left out |
| `test/` | a made-up Garmin and the tests: `npm test`. `node test/serve.js <folder>` runs the app and the helper together |

The phone's side is `nitfit-src/health/real-band.js`.

## Where it runs

https://nitfit-band-helper.vercel.app/api/band, on Vercel's free plan. It isn't tied to this repository: a push changes nothing there, the files of
this folder (without `test/`) are sent by hand.

| Name | What |
| --- | --- |
| `PASS_SECRET` | 32 random bytes in base64 (`openssl rand -base64 32`). Never in this repository. A new one disconnects everybody: they paste a key again |
| `PAGE_ORIGIN` | only for tests. Without it `https://nitpaudel.github.io` |

Not tried yet with a real key: everything stands on Garmin's own pages (read on 29 December 2026) and made-up answers.
