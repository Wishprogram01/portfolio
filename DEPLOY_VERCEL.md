# Deploying to Vercel (Beginner Guide)

Follow these steps to publish your portfolio with Neon Postgres and Vercel Blob:

## 1. Push the Code to GitHub
1. Create a new repository on [GitHub](https://github.com/new) (e.g. `darwisy-portfolio`).
2. In your local project folder, run:
   ```bash
   git init
   git add .
   git commit -m "Initial portfolio"
   git branch -M main
   git remote add origin https://github.com/<your-username>/darwisy-portfolio.git
   git push -u origin main
   ```

## 2. Import the Repository in Vercel
1. Sign in to [Vercel](https://vercel.com) with your GitHub account.
2. Click **Add New... -> Project**.
3. Select your `darwisy-portfolio` repository and click **Import**.
4. Leave the build settings at their defaults (`npm run build` / `dist`, already configured in `vercel.json`) and click **Deploy**.

## 3. Add Neon Postgres & Vercel Blob (Storage Tab)
1. Open your newly deployed project in the Vercel dashboard and go to the **Storage** tab.
2. **Add Neon Postgres**:
   - Click **Create Database** -> select **Neon** (under Marketplace Database Providers) -> **Continue**.
   - Pick the free plan and closest region, then connect it to your project.
   - Vercel automatically adds `DATABASE_URL` to your project's Environment Variables.
   - On the first request, the app automatically creates the `portfolio_store` table.
3. **Add Vercel Blob**:
   - In the same **Storage** tab, click **Create Database** -> select **Blob** -> **Continue**.
   - Name the store (e.g. `portfolio-uploads`), connect it to your project, and click **Create**.
   - Vercel automatically adds `BLOB_READ_WRITE_TOKEN` to your Environment Variables.

## 4. Set Admin Environment Variables
1. Go to **Settings -> Environment Variables** in your Vercel project.
2. Add two new variables (check **Production**, **Preview**, and **Development**):
   - `ADMIN_PASSWORD`: A strong password you will use to sign in at `/admin`.
   - `SESSION_SECRET`: A random secret string (32+ characters). You can generate one locally with:
     ```bash
     node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
     ```
3. Confirm that `DATABASE_URL` and `BLOB_READ_WRITE_TOKEN` are also listed.

## 5. Redeploy & Sign In
1. Go to the **Deployments** tab, open the menu (`...`) on the latest deployment, and click **Redeploy**.
2. Visit `https://<your-project>.vercel.app/admin` and sign in using your `ADMIN_PASSWORD`.
3. Upload your profile photo, add projects, certificates, and contact links — everything saves directly to Neon Postgres and Vercel Blob.
