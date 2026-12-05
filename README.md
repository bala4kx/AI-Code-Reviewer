# AI Code Reviewer

A small full-stack web app that sends pasted code to the OpenAI API and returns validated, structured review findings.

## Run locally

```bash
npm install
copy .env.example .env
# Add your OpenAI API key to .env
npm start
```

Open http://localhost:3000. Run the automated checks with `npm test`.

The server automatically reads `.env` when it starts. If port 3000 is already
in use, set `PORT=3001` in `.env` and open http://localhost:3001 instead.

## Included safeguards

- API keys stay on the server; the browser never receives them.
- Request size and JSON parsing are limited.
- AI output is schema-checked before it reaches the interface.
- Findings must use valid severities and real source line numbers.
- User-provided text is HTML-escaped before rendering.

## Notes

This is a focused starter, not a replacement for human review. Do not paste secrets or production credentials into any third-party model service.
