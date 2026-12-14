# NceiJARVIS

Next.js app for startups, funders and builders:
- **Home:** animated network view with sign-up and sign-in.
- **Accounts:** email and password, scrypt-hashed, signed httpOnly session cookie.
- **Digest:** each user follows up to 8 topics and gets a daily digest from Hacker News (cached per day). If `LLM_BASE_URL` is set, a short brief is written from the headlines only.
- **Matcher:** users publish listings (raising, funder, selling services, client, selling a repo, buyer). The server scores counterpart listings and users can send intro requests. Contact details are shared only with the person you request an intro from.
- **Chat, Catalogue, Planner, Commands:** the OpenJarvis tools from the earlier version.

## Deploy on Vercel
1. Push this folder to Git and import it at vercel.com/new.
2. In the project, open **Storage**, add a **Neon Postgres** database, and connect it. This sets `DATABASE_URL`.
3. Under **Settings, Environment Variables**, add `SESSION_SECRET` (run `openssl rand -hex 32`). Optionally add `LLM_BASE_URL`, `LLM_API_KEY`, `LLM_MODEL`.
4. Deploy. Tables are created automatically on first use.

## Run locally
```
npm install
cp .env.example .env.local   # fill in DATABASE_URL and SESSION_SECRET
npm run dev
```

## Before you take real users
- **Legal:** connecting startups with investors may count as brokering securities in some countries. Charge flat fees, not a share of deals, and get a lawyer to review. Add terms and a privacy policy.
- **Trust:** add email verification, listing moderation and a report button. Selling code needs verification and escrow, which this app does not do.
- **Email:** the digest is web-only. Add a sender such as Resend and a Vercel Cron job to email it.
- **Scale:** login rate limiting is per server instance. Use a shared store such as Upstash Redis for production, and move schema creation into proper migrations.
- **Matching:** scoring is rule-based with keyword overlap. Embeddings (for example pgvector) would match by meaning.
- **Digest sources:** only Hacker News today. Reliable funding data needs paid sources whose licences you must check.

## Sample listings
Set `ADMIN_KEY` (16+ characters) in Vercel and redeploy. While signed in, open `/api/admin/seed?key=YOUR_KEY` to add 26 clearly labelled sample listings (all fictional). Open `/api/admin/seed?key=YOUR_KEY&action=remove` to delete them once you have real listings. Samples show a SAMPLE tag and cannot receive intros.

## Venture Studio (from the NCEI Jarvis blueprint)
Console tab "Venture Studio": Idea Bank (17 categories; open, private-by-invitation, concept seeking a founder, venture seeking partners), Build With Me (six participation models), Help Wanted (paid, collaboration, expert advice, co-founder search), applications with owner accept/decline, and a fit score using the blueprint weights (skills 30, experience 20, industry 15, commitment 15, availability 10, geography and language 10). Contact email is shared only after the owner accepts. Nothing implies equity; publishing does not protect an idea. Not built yet: agency services and payments, validation reports, workspaces, Arabic RTL, organisation accounts.

## Email digest and cron
Set RESEND_API_KEY, EMAIL_FROM, SITE_URL and CRON_SECRET (16+ chars). vercel.json runs /api/cron/digest daily at 05:00 UTC for members who switched the email digest on. Topic results are cached once per topic per day and shared.

## Agency, workspaces and challenges (blueprint workflows C, D, E, F)
- Agency tab: request a service (6 departments, 5 commercial formats), providers send proposals, the client approves one, the provider delivers, the client accepts or asks for changes, the client records a payment and the provider confirms receipt. Status moves only in that order, every step is logged, payment rows are never edited, and a request is Reconciled when confirmed payments equal the agreed price. The platform does not move money. Providers turn on "I offer services" in the profile. A paid Help Wanted post can be turned into a service request.
- Workspaces tab: private startup rooms from an idea or an existing business: roadmap stage, team (only people you accepted), tasks and milestones, and a validation report built from the seven blueprint areas. Reports separate founder-provided text from missing evidence and are not predictions. If LLM_BASE_URL is set, unverified AI questions are added and labelled.
- Co-founder matching: members who tick "let founders find me" appear as suggestions on Build With Me posts, with skills and bio only. Invite, they reply, the owner accepts, contact is shared.
- Challenges tab: organisations publish a problem, you approve it before it shows (signed in, then open /api/admin/challenges?key=ADMIN_KEY to list pending, add &id=N&action=publish), members submit, the owner shortlists, contact is shared on shortlist.
- Not built: reviews, retainers and milestone billing, proposal templates, notifications, file storage, organisation accounts, Arabic right-to-left layout, membership tiers and billing.

## Admin console and voice studio

Open `/admin` (or `/#admin`, which redirects). Sign in with `ADMIN_PASSWORD` (set in Vercel; 10+ characters; also requires `SESSION_SECRET`). The password is never stored in code or the database. Changing it signs out all admin sessions.

Admin can: see stats; search, disable/enable or delete members; close registration; hide console tabs and built-in services on the Talk page; add custom services (links must start with `/` or `https://`); publish or reject pending challenges; and write a voice script for any section, then generate AI audio and show a "Listen to me" button there.

Voice: set `GEMINI_API_KEY` (Google AI Studio) for a generated voice. Without it, the button uses each visitor's browser voice. Hiding a tab hides it only; it does not delete data or block its API.

## Commercial Execution Layer

- **Agency Network**: requests, proposals, approval, delivery, acceptance, payment record (Agency tab).
- **Marketplace**: providers publish fixed-price packages; ordering skips proposals and starts the project in delivery.
- **Project Operations**: provider milestones, client approval of each milestone, full event history.
- **Commercial Ledger**: when the client approves, the arrangement is frozen: platform commission (admin sets 0 to 30%, default 10%), participant shares named by the provider (collaborator, creator, referrer; up to 5, 60% total), and the provider keeps the remainder. Shares are `pending` until the client's payments are confirmed in full, then `payable`; the admin marks them `settled` after the transfer is made outside the platform (Admin, Ledger). Members see their own lines under Agency, Earnings. Cancelled projects void pending lines.
- **AI Business Copilot**: "Check my brief" on the request form lists what a provider would need and is missing (rule-based, no model needed).
- **Institutional Services**: admin adds programmes, memberships and partnerships (Admin, Institutional); members send enquiries.

NceiJARVIS records and tracks; it does not hold or move money. Recorded shares are not legal advice. Have a lawyer review your terms before taking real payments.

## Daily Insights and notifications

- **Daily Insights**: one issue per day, published at 12:00 Beirut time, kept forever at `/insights` (archive), `/insights/YYYY-MM-DD` and `/insights/feed.xml` (RSS). Each issue has regional headlines (Wamda and any `DIGEST_FEEDS`), what builders are discussing on Hacker News, an optional AI read of those headlines (clearly labelled, only if an AI key is set), and counts of public activity on NceiJARVIS. Every headline links to its source.
- **How it runs**: `vercel.json` has a cron at 10:00 UTC (12:00 Beirut in winter, 13:00 in summer when Lebanon is on UTC+3; change to `0 9 * * *` in summer if you want exactly noon). The cron needs `CRON_SECRET`. As a fallback, opening `/insights` after 12:00 Beirut time publishes today's issue if it is missing. If the news sources are unreachable, the issue is retried and not published empty. Vercel Hobby allows 2 cron jobs; this project uses exactly 2 (digest and insights).
- **Newsletter email**: members opt in under Digest. Needs `RESEND_API_KEY`, `EMAIL_FROM`, `SITE_URL`. Each member gets each issue once (up to 150 per run); one-click unsubscribe in every email.
- **Notifications**: members get an in-app Notices bell and an email for proposals, approvals, deliveries, milestones, payments, payable shares and settlements. Each member can switch the emails off (Digest tab or the link in the email). In-app notices always appear.

## Jarvis: briefing, radar and context-aware chat

- **Briefing and radar** (no AI needed): the dashboard opens with a short briefing in the Jarvis voice and a list of things that need attention: proposals waiting, undelivered or unaccepted work, projects past their agreed delivery time, payments to confirm, payable shares, pending applications, profile gaps. Each line opens the right screen. It is rule-based, so it never invents anything.
- **Ask Jarvis** (needs `LLM_BASE_URL`, `LLM_API_KEY`, `LLM_MODEL`): a drawer on every tab. Jarvis knows the member's name, skills, topics, the tab they are on, the project they are viewing (only if they are the client or provider) and the radar. It can only suggest and draft; it cannot send messages, move money or change records. Member-written text is passed as data and Jarvis is told never to follow instructions inside it.
- **Cost control**: `CHAT_DAILY_LIMIT` messages per member per day (default 40).
- **Voice and wording** live in `lib/persona.js`. Edit it to change the personality.
- Google AI Studio offers an OpenAI-compatible endpoint, so `LLM_BASE_URL` can point at it with your Gemini key as `LLM_API_KEY`. Check Google's current documentation for the exact URL and model name.

## Public pages: JARVIS chatbot, inquiry form, privacy notice

- **JARVIS chatbot** (bottom-right on public pages): works with no AI key, answering from the built-in FAQ in `lib/faq.js`. With `LLM_BASE_URL` set it answers in the Jarvis voice from the same FAQ only, up to `PUBLIC_CHAT_DAILY_LIMIT` messages a day, then falls back to the FAQ. Rate-limited per visitor. It cannot see accounts or take actions.
- **Inquiry form** at `/inquiry`: stored in the database, read and handled under Admin, Inquiries. Needs explicit consent, has a honeypot and rate limits. Set `INQUIRY_NOTIFY_EMAIL` to be emailed on each one.
- **Cookie notice banner, Privacy Policy, Terms of Use, Cookie Notice**: written to match what the app actually does (only essential cookies, no analytics). You must set `LEGAL_ENTITY`, `LEGAL_ADDRESS`, `CONTACT_EMAIL`, `GOVERNING_LAW`, and have a lawyer review the texts before launch. These are drafts, not legal advice.
- **Known GDPR gap**: the site loads its font from Google Fonts, which sends visitors' IP addresses to Google. Self-hosting the font (for example with `next/font/google`, which downloads it at build time) removes that.
- **Known GDPR gap**: members cannot yet export or delete their own data in the app; the privacy page tells them to email the contact address.

## Workspace map, "Inside the brain", Jarvis in every service, shared template

- **My Brain** (first tab): signing up lands members in a workspace map with them at the centre and their topics, skills, posts, workspaces, projects, applications, matches and headlines around them, with ranked lists on the left and detail on the right. Built from `/api/brain`, which returns only the member's own data plus public post titles ranked for them.
- **/brain, "Inside NceiJARVIS brain"**: public page explaining the methodology and technicalities. Its numbers (fit weights, validation areas, fee-split example, departments) are read from the code, so they stay accurate.
- **Jarvis inside each service** (needs `LLM_BASE_URL` for AI; otherwise labelled template fallbacks): structure a rough idea and suggest roles; draft an application message; improve a service brief; draft a proposal scope; write a package description; summarise challenge submissions; prepare a brief of an inquiry for the admin. Rule-based and always on: proposal notes (budget fit, typical price from three or more past projects, plain-language fee split, warnings), "for your topics" headlines, radar. Visible, editable memory under Ask Jarvis. Jarvis only fills forms or shows text; members press send.
- **Jarvis Plus**: an admin can switch it on per member (Admin, Members). It multiplies their daily AI allowance. There is no payment system behind it.
- **Shared HUD template**: every page has the corner brackets, the top system strip, the bottom status bar and the same panel style (`components/HudFrame.js` and the end of `app/globals.css`).
