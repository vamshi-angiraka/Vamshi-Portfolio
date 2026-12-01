/* ==========================================================================
   SITE CONFIG — the single place for every personal value on the site.
   Edit this file only; index.html and main.js read from it. Nothing personal
   is hardcoded anywhere else.
   ========================================================================== */
window.SITE_CONFIG = {
  name: 'Vamshi Angiraka',

  email: 'avamshi881@gmail.com',
  phone: '+918712334819',              // used for the tel: link (no spaces)
  phoneDisplay: '+91 87123 34819',     // what visitors see
  location: 'Khammam, Telangana, India',
  locationShort: 'Khammam, IN',

  socials: {
    github:    'https://github.com/vamshi-angiraka',
    linkedin:  'https://linkedin.com/in/angiraka-vamshi',
    x:         'https://x.com/Vamshi666818',
    instagram: 'https://www.instagram.com/vamshiii__01'
  },

  resumeUrl: 'assets/docs/Vamshi-Resume.pdf',
  resumeFileName: 'Vamshi-Resume.pdf',

  repos: {
    campusCircle:  'https://github.com/vamshi-angiraka/Campus-Circle',
    proviewAi:     'https://github.com/vamshi-angiraka/Proview-AI',
    roadDamage:    'https://github.com/vamshi-angiraka/Automated-Road-Damage-Detection-Using-UAV-Images-and-Deep-Learning-Techniques',
    // TODO: this currently points at your GitHub profile, not a repo. Replace with the real repo URL.
    salesAnalysis: 'https://github.com/vamshi-angiraka',
    twitterBots:   'https://github.com/vamshi-angiraka/Detecting-Malicious-Twitter-Bots-Using-Machine-Learning',
    vidyaMitra:    'https://github.com/vamshi-angiraka/VidyaMitra-AI-Career-Assistant'
  },

  /* ----------------------------------------------------------------------
     CONTACT FORM
     provider:
       'mailto'     → default (matches your previous portfolio): opens the
                      visitor's email app pre-filled with Name, Email,
                      Subject and Message addressed to `email` above. Works
                      with zero API keys, accounts, or backend.
       'formsubmit' → free, no backend, no API key signup. Sends directly to
                      `email` above (requires http(s):// + one-time email
                      activation on first submit).
       'web3forms'  → free, no backend. Get a public access key at web3forms.com
                      (enter your email there; the key is safe to put here).
       'formspree'  → free, no backend. Create a form at formspree.io and paste
                      its endpoint, e.g. https://formspree.io/f/xxxxxxxx
       'custom'     → your own backend (see server/ for a FastAPI example).
                      Receives JSON: { name, email, subject, message }
     ---------------------------------------------------------------------- */
  contact: {
    provider: 'mailto',
    formsubmitEndpoint: '',            // optional: paste hashed FormSubmit URL/token after activation
    web3formsAccessKey: '',
    formspreeEndpoint: '',
    customEndpoint: '',                // e.g. 'https://api.yourdomain.com/contact'
    subjectPrefix: '[Portfolio]'
  }
};
