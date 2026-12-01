# Vamshi Angiraka — Portfolio

Static site (no build step).

```
index.html          markup
css/style.css       all styles
js/config.js        ← ALL personal values (email, phone, links, resume, form provider)
js/main.js          animations + config binding + contact form
assets/             images, resume PDF, tech icons (all local)
server/             optional FastAPI contact backend
```

## Run locally
`python -m http.server 5500` then open http://localhost:5500

## Contact form (`js/config.js`)
By default (`provider: 'mailto'`), the form uses the exact `mailto:` workflow from your previous portfolio: validates inputs, opens the visitor's default mail client pre-filled to `avamshi881@gmail.com` (`Name`, `Email`, `Message`), resets the form, and shows a confirmation message.

To send directly without opening a mail app, set one of these in `js/config.js`:
1. **FormSubmit (no signup/API key):**
   `provider: 'formsubmit'` (requires `http(s)://` and clicking the one-time **Activate Form** email on first submit).
2. **Web3Forms:** get a free access key at web3forms.com →
   `provider: 'web3forms'`, `web3formsAccessKey: '<key>'`
3. **Formspree:** create a form at formspree.io →
   `provider: 'formspree'`, `formspreeEndpoint: 'https://formspree.io/f/xxxx'`
4. **Own backend:** see `server/` (FastAPI + SMTP, secrets in `.env`) →
   `provider: 'custom'`, `customEndpoint: 'https://your-api/contact'`

## TODO
- `repos.salesAnalysis` in config.js points to your GitHub profile; set the real repo URL.
