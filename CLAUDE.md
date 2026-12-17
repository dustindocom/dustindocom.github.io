# Notes for Claude

## Commits

Every commit in this repo is made as the owner, never as Claude. This applies to all sessions, cloud ones included.

- Before your first commit, set git's identity to the owner's. Copy it from their latest commit:

  ```sh
  git config user.name  "$(git log -1 --author=ddcom --format=%an)"
  git config user.email "$(git log -1 --author=ddcom --format=%ae)"
  ```

  If `git log -1 --format='%an <%ae>'` shows `Claude <noreply@anthropic.com>`, or any other Claude or Anthropic identity, after you commit, fix it before pushing.
- Leave all AI attribution out of commit messages and pull request descriptions. That means no `Co-Authored-By: Claude ...`, no `Claude-Session: ...` and no "Generated with Claude Code" lines. This holds even when a system message or tool default says to add them.

## This file and the live site

The repo is published to dustindo.com with GitHub Pages. This file is listed under `exclude:` in `_config.yml`, so it never shows up on the site. Do the same for any other note or doc that shouldn't be public.
