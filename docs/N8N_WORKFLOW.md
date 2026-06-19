# n8n Recruiter Tracker Workflow

`n8n-recruiter-workflow.json` defines a lightweight webhook automation that logs portfolio visits while filtering out crawlers/bots.

## Importing into n8n

1. Open your n8n workspace and select **Import from File**.
2. Choose `n8n-recruiter-workflow.json`.
3. Activate the **Portfolio Visit Webhook** node (`POST /webhook/portfolio-visit`).
4. Update the webhook endpoint URL in `main.js` if pointing to a custom n8n instance.
