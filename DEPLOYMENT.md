# Deployment

The shared .env defaults to Test and keeps the API already used by this project.
Run npm run dev locally. Local authentication uses http://localhost:3000.

For each production customer, set these values in the build environment or
.env.production.local in that customer's deployment checkout:

    DEMO_ENV=production
    PRODUCTION_API_URL=https://api.customer.example
    PRODUCTION_SITE_URL=https://shop.customer.example

Use HTTPS origins without paths. Set EXTRA_IMAGE_ORIGINS as a comma-separated
list if the API returns images from separate hosts. If this customer's builder
uses a separate dashboard, set NEXT_PUBLIC_DASHBOARD_ORIGIN to its origin.

Run npm ci and npm run build, then deploy the matching .next/standalone output.
Include public and .next/static in the standalone layout and start server.js.
Set AUTH_SECRET privately for the running server, using a separate value per
customer. Set AUTH_URL to the same site origin in the standalone server
environment for Auth.js integrations that read runtime environment variables.
When changing a domain, update the deployment variables, rebuild, and restart.
Keep DNS, TLS and backend CORS aligned with the customer site.
