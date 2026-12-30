# GitPlain

Paste any public GitHub link and get a clear, plain-language explanation — designed especially for non-technical readers who rarely visit GitHub. No backend, no build step, and no AI API key required.

## What it explains
- **Plain-English summary** cleaned up from the project's welcome page (README), with hover/tap definitions on confusing tech words.
- **Everyday analogy** ("Think of it like...") tailored to the type of project.
- **Can I actually use it?** Clear verdict showing whether it's a readable list/guide, a downloadable app, or a building block for programmers.
- **Ready-to-download check** that inspects the latest GitHub Release for Windows, Mac, Linux, or Android files.
- **Is it safe to trust?** Public trust signals including bookmarks (stars), organization vs. individual creator, license transparency, security policy, automated checks, age, and update activity.
- **Can you run it locally?** Practical verdict, detected tools/requirements, and collapsible step-by-step instructions.
- **Useful guides included inside** — links directly to `SECURITY.md`, `CHANGELOG.md`, `CONTRIBUTING.md`, `FAQ.md`, `LICENSE`, and extra guides inside `docs/`.
- **Tech words on this page, translated** — a mini-dictionary showing only the terms relevant to that repository.

## How to run
1. Download or clone this repository.
2. Open `index.html` in any web browser — or serve it locally with:
   ```bash
   python -m http.server 8765
   ```
   and visit `http://localhost:8765`.

## How it works
GitPlain runs 100% locally in your browser using the public GitHub REST API. No tracking, no servers, and no API keys needed.
