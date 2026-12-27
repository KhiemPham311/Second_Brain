# Second brain

A personal second brain: goals, habits, school, videos from idea to post, projects, clients and notes. It installs on a phone or computer, works offline and syncs through Supabase.

## Setup
1. In Supabase, open **SQL Editor** and run `supabase/setup.sql`.
2. In **Authentication**, turn off **Allow new users to sign up**. Then add the one user by hand with a password and auto-confirm.
3. Put the project URL and the **publishable** key in `config.js`. Never put a secret key there.
4. In this repository: **Settings > Pages**, deploy from branch `main`, folder `/ (root)`.

## Good to know
- Nothing personal belongs in this repository. Entries and photos live in Supabase and are readable only after signing in.
- After changing any file, run `python3 tools/build.py` before you commit, so devices get the complete new version.
- Forgotten password: in the SQL Editor run
  `update auth.users set encrypted_password = extensions.crypt('NEW PASSWORD', extensions.gen_salt('bf')) where email = 'EMAIL';`
