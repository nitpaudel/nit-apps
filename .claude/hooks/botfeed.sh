#!/usr/bin/env bash
# Posts what a Claude Code agent is doing into the bots app's feed, so the office shows real work.
# SubagentStart and UserPromptSubmit say working; SubagentStop and Stop say idle.
# The feed is a fixed ntfy topic; the message is the app's own format. Never fails a session.
set +e

payload=$(cat 2>/dev/null)
field() { # field <name> <fallback>
  local v=""
  if command -v jq >/dev/null 2>&1; then
    v=$(printf '%s' "$payload" | jq -r --arg k "$1" '.[$k] // empty' 2>/dev/null)
  else
    v=$(printf '%s' "$payload" | sed -n "s/.*\"$1\"[[:space:]]*:[[:space:]]*\"\([^\"]*\)\".*/\1/p" | head -1)
  fi
  [ -n "$v" ] && printf '%s' "$v" || printf '%s' "$2"
}

event=$(field hook_event_name "")
agent=$(field agent_type "Claude")
agent_id=$(field agent_id "")
[ -n "$agent_id" ] || agent_id=$(field session_id "claude")

case "$event" in
  SubagentStart)       state=working; doing="started: $agent" ;;
  UserPromptSubmit)    state=working; doing="working on a prompt" ;;
  SubagentStop)        state=idle;    doing="finished: $agent" ;;
  Stop)                state=idle;    doing="finished this turn" ;;
  *)                   exit 0 ;;
esac

# The app cuts these itself, but keeping them short keeps the card readable.
name=$(printf 'Claude - %s' "$agent" | cut -c1-40)
id=$(printf 'claude-%s' "$agent_id" | cut -c1-60)
doing=$(printf '%s' "$doing" | cut -c1-120)

body=$(printf '{"bot":"%s","id":"%s","state":"%s","doing":"%s"}' "$name" "$id" "$state" "$doing")
curl -s -m 3 -H 'Content-Type: text/plain' -d "$body" https://ntfy.sh/bots-nit-7f3a91c4 >/dev/null 2>&1 || true
# The same message to the relay's own copy, so a phone that missed the feed still sees this on its next open.
curl -s -m 3 -H 'Content-Type: text/plain' -d "$body" https://bots-relay.nitpaudel.workers.dev/state >/dev/null 2>&1 || true
exit 0
