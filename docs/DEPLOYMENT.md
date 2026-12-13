# Deployment and GitHub Guide

## Part A: Put the project on GitHub (every member commits their own work)

The guidelines check the commit history in the viva, so each member must commit their own changes.

1. **Leader creates the repository.** On github.com, click New repository, name it `benthic-intel`, set it to Public, and do not add a README (the project already has one). Click Create.
2. **Leader pushes the first commit.** In the project folder:
   ```bash
   git init
   git add .
   git commit -m "Initial project setup: Vite, React, Bootstrap, routing"
   git branch -M main
   git remote add origin https://github.com/<your-username>/benthic-intel.git
   git push -u origin main
   ```
3. **Each other member** clones the repository and makes their own commits on their own part:
   ```bash
   git clone https://github.com/<leader-username>/benthic-intel.git
   cd benthic-intel
   git config user.name "Your Name"
   git config user.email "your-email@example.com"
   # make your changes, then:
   git add src/components/modules/Module13Submersible.jsx
   git commit -m "Module 13: submersible hold-to-descend controls"
   git pull --rebase origin main
   git push origin main
   ```
   Commit small, specific changes under your own name. Do not commit the whole project at once under one name.
4. Keep `node_modules/` out of Git. The `.gitignore` already does this.

## Part B: Deploy on GitHub Pages (free, recommended)

1. Push the project to GitHub (Part A).
2. In the repository, open **Settings > Pages**.
3. Under **Build and deployment**, set **Source** to **GitHub Actions**.
4. Open the **Actions** tab. The workflow "Deploy Benthic Intel to GitHub Pages" runs on every push to `main`. Wait for the green tick.
5. Your live link is `https://<your-username>.github.io/benthic-intel/`. Copy it into the report and the README.

Because the app uses HashRouter and `base: './'`, every route works on GitHub Pages, including deep links such as `#/module/13`.

### Custom domain (optional)

1. Buy a domain or use a free one, then in **Settings > Pages > Custom domain**, enter it and save.
2. At your DNS provider, add a CNAME record pointing `www` to `<your-username>.github.io`, or the A records GitHub lists in its documentation.
3. Tick **Enforce HTTPS** once the certificate is issued.

## Part C: Deploy on Vercel (alternative)

1. Sign in at vercel.com with GitHub.
2. Click **Add New > Project**, import `benthic-intel`.
3. Framework preset: **Vite**. Build command: `npm run build`. Output directory: `dist`.
4. Click **Deploy**. The `vercel.json` file already has the rewrite rule for single-page routes.

## Part D: Check the live site

- Open the link on a phone and on a laptop.
- Open a deep link (for example `#/module/11`) directly and check it loads.
- Turn on airplane mode after one visit and reload (Module 16 shows the offline state).
- Run Lighthouse in Chrome DevTools (F12 > Lighthouse) for Performance, Accessibility, Best Practices and SEO. Save the report to `evidence/`.
