# Deployment

For local setup, copy .env.example to .env to use the default test URLs, then run npm run dev. The .env file stays outside Git.
Local authentication uses http://localhost:3000.

On each customer deployment, set these variables on the build server or in
.env.production.local in the deployment checkout:

    API_URL=https://api.customer.example
    SITE_URL=https://shop.customer.example

Use HTTPS origins without paths. Server environment variables take precedence
over files. EXTRA_IMAGE_ORIGINS is optional for separate media hosts.
If the builder uses a separate dashboard, set NEXT_PUBLIC_DASHBOARD_ORIGIN.

Run npm ci and npm run build. Deploy .next/standalone with public and
.next/static in the standalone layout, then start server.js. Set AUTH_SECRET
privately for each running deployment. For standalone runtime Auth.js settings,
set AUTH_URL to the same value as SITE_URL in the server environment.
After changing a domain, rebuild and restart. Keep DNS, TLS and backend CORS
aligned with the customer site.


### Coming Soon branding

Place the client logo at public/logo.png before starting the deployed server.
For standalone deployments, use the public folder next to the standalone
server.js. Restart after adding the file for the first time. Keep the filename
the same for each client release. The Genius System logo ships with the app.
