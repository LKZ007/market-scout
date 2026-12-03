# Market Scout price relay (free)

A tiny Cloudflare Worker that lets the iPhone version of Market Scout show UK and worldwide prices
and long charts. Free Cloudflare plan: 100,000 requests a day, no card needed.

## Set it up (about 5 minutes)

1. Go to https://dash.cloudflare.com/sign-up and create a free account (email + password, then confirm your email).
2. In the left menu open **Compute (Workers)** → **Workers & Pages**, then press **Create** → **Create Worker**
   (if asked, pick **Start with Hello World**).
3. Name it `market-scout-prices` and press **Deploy**.
4. Press **Edit code**. Delete everything in the editor, paste the whole of `worker.js` from this folder,
   then press **Deploy** (top right).
5. Copy the worker's address. It looks like `https://market-scout-prices.YOURNAME.workers.dev`.
6. In Market Scout on your iPhone: **Live data setup** → **Price relay** → paste the address → **Save**.
   It tests itself and shows a Vodafone price when it works.

The relay only answers requests from https://lkz007.github.io, only fetches share charts from
Yahoo Finance, stores nothing and never sees your Finnhub or Trading 212 keys.
Yahoo Finance is unofficial and its non-US prices can be about 15 minutes behind.
