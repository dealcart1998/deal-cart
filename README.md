# Deal Cart — free starter website

This starter includes:
- Public responsive deals homepage (`index.html`)
- Admin sign-in and deal management (`admin.html`)
- Full editable HTML/CSS/JavaScript source
- Supabase database + authentication setup (`supabase.sql`)

## Important about "free"
You can start on free tiers: GitHub Pages (free hosting and a `*.github.io` address) + Supabase Free (database and admin authentication). Free-tier limits and provider terms can change. A custom `.com` domain is normally paid. No hosting can be promised free forever.

## Setup (one-time)
1. Create a free account at https://supabase.com and create a project.
2. Open **SQL Editor** in Supabase, paste all of `supabase.sql`, and run it.
3. In Supabase **Project Settings → API**, copy the Project URL and anon/public key.
4. Edit `config.js` and replace the two placeholder values. Use only the anon/public key; NEVER use the `service_role` or secret key in browser files.
5. In Supabase **Authentication → Users**, create your admin user with email and password.
6. Copy that user's UUID. In SQL Editor run:
   `update public.profiles set role='admin' where id='PASTE-USER-UUID-HERE';`
7. Test locally by opening the files through a local web server, or upload the files to a GitHub repository and enable **Settings → Pages → Deploy from a branch**. For the simplest setup, keep all files in the repository root.
8. Visit `admin.html`, sign in, and add a test deal. Then visit the homepage.

## Publishing / safety notes
- Admin access is checked by Supabase Auth and Row Level Security policies in the database; do not remove those policies.
- Never publish passwords, Supabase secret/service-role keys, or private credentials.
- Only use product photos and offer details you are allowed to use. Keep prices and availability updated.
- Affiliate links should be disclosed clearly (for example: "We may earn a commission from qualifying purchases"). Follow each affiliate program's rules.
- Deal Cart does not process payments; the Buy Now link sends visitors to the retailer.
- The starter is a working foundation, not a hosted live website. You still need to connect Supabase and publish it.

## Customizing
Edit `styles.css` for colors/layout and `index.html` for homepage sections. All source files are included.
