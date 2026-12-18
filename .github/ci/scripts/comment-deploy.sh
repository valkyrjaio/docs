#!/usr/bin/env bash
#
# This file is part of the Valkyrja Docs package.
#
# Copyright (c) 2016-present Melech Mizrachi
#
# Released under the MIT License. See LICENSE.md for details.
#
# ---------------------------------------------------------------------------
# Deploy comment.
#
# Reports a deploy of the site on the pull request whose merge started it. One
# comment holds the report, and each later state of the same deploy edits it.
# A push that no merged pull request made gets no comment.
#
# Reads GH_TOKEN, GH_REPO, COMMIT_SHA, STATE, RUN_URL, and PAGE_URL from the
# environment. STATE is `started`, `success`, `failure`, or `cancelled`.
#
# Usage:
#
#     .github/ci/scripts/comment-deploy.sh
# ---------------------------------------------------------------------------

# A bare `run:` step invokes this script, so it sets `set -e`. A comment must never decide the
# result of the deploy, so each call that can fail reports the failure and the script exits 0.
set -e

TAG='<!-- workflow-id: docs-deploy -->'

PR_NUMBER=$(gh api "repos/$GH_REPO/commits/$COMMIT_SHA/pulls" \
  --jq '[.[] | select(.merged_at != null)][0].number // empty' 2>/dev/null) || {
  echo "Could not read the pull request of $COMMIT_SHA."
  exit 0
}

if [[ -z "$PR_NUMBER" ]]; then
  echo "No merged pull request made $COMMIT_SHA, so there is nothing to comment on."
  exit 0
fi

case "$STATE" in
  started) RESULT='Deploying' ;;
  success) RESULT="Deployed to $PAGE_URL" ;;
  failure) RESULT='Failed' ;;
  cancelled) RESULT='Cancelled' ;;
  *) RESULT="Ended as $STATE" ;;
esac

BODY="### Docs deploy

| Run | Result |
| --- | ------ |
| [Deploy]($RUN_URL) | $RESULT |

$TAG"

# Warning: `--paginate` is required. The API returns 30 comments per page, so the comment on a busy
# pull request sits past the first page and is never found without it.
# A failed lookup would read as no comment, and the script would post a second one.
COMMENT_IDS=$(gh api --paginate "repos/$GH_REPO/issues/$PR_NUMBER/comments" \
  --jq ".[] | select(.body | contains(\"$TAG\")) | .id" 2>/dev/null) || {
  echo "Could not read the comments on #$PR_NUMBER."
  exit 0
}
COMMENT_ID=$(tail -n 1 <<< "$COMMENT_IDS")

if [[ -n "$COMMENT_ID" ]]; then
  gh api --method PATCH "repos/$GH_REPO/issues/comments/$COMMENT_ID" -f body="$BODY" > /dev/null \
    && echo "Updated the deploy comment on #$PR_NUMBER." \
    || echo "Could not update the deploy comment on #$PR_NUMBER."
else
  gh api --method POST "repos/$GH_REPO/issues/$PR_NUMBER/comments" -f body="$BODY" > /dev/null \
    && echo "Posted the deploy comment on #$PR_NUMBER." \
    || echo "Could not post the deploy comment on #$PR_NUMBER."
fi

exit 0
