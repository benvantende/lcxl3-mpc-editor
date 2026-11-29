#!/bin/sh
# sync-mpc-projects.sh - copy the MPC's project files (.xpj) into the
# "MPC projects" folder next to this script, over SSH.
#
#   sh sync-mpc-projects.sh 192.168.1.50   first time: give the MPC's IP address
#   sh sync-mpc-projects.sh                after that it remembers the address
#   sh sync-mpc-projects.sh --watch        keep checking every 5 seconds (Ctrl+C stops)
#
# One way only: it reads from the MPC and never changes anything there.
# It copies only new or changed projects and never deletes anything here.
# The MPC needs SSH on (Developer panel); it logs in as root.
#
# Projects are looked for in "/media/MPC SSD/TRACKS" (a drive the MPC shows as
# "MPC SSD") and "/nvme/MPC Documents" (internal storage). Drives show up under
# /media/<name as the MPC shows it>. To look elsewhere, set MPC_ROOTS to a list
# separated by colons:
#   MPC_ROOTS="/media/MY SD/Projects:/nvme/MPC Documents" sh sync-mpc-projects.sh

set -eu

here=$(cd "$(dirname "$0")" && pwd)
dest="$here/MPC projects"
hostfile="$here/.mpc-host"
roots=${MPC_ROOTS:-/media/MPC SSD/TRACKS:/nvme/MPC Documents}

watch=; told=
if [ "${1:-}" = --watch ]; then watch=1; shift; fi
host=${1:-}
[ -n "$host" ] || host=$(cat "$hostfile" 2>/dev/null || true)
if [ -z "$host" ]; then
  echo "Give the MPC's IP address, for example: sh $0 192.168.1.50"
  exit 1
fi

# One SSH connection, reused for every file.
ctl="${TMPDIR:-/tmp}/mpc-sync-$$"
SSH="ssh -o ConnectTimeout=8 -o ControlMaster=auto -o ControlPath=$ctl -o ControlPersist=30"
cleanup() { ssh -o ControlPath="$ctl" -O exit "root@$host" 2>/dev/null || true; }
trap cleanup EXIT

# Quote a value for the MPC's shell.
q() { printf "'%s'" "$(printf '%s' "$1" | sed "s/'/'\\\\''/g")"; }

sync_once() {
[ -n "$watch" ] || echo "Looking for projects on $host ..."
list=$( { printf 'ROOTS=%s\n' "$(q "$roots")"; cat <<'EOF'
IFS=:
for r in $ROOTS; do
  if [ ! -d "$r" ]; then printf 'missing\t%s\n' "$r"; continue; fi
  find "$r" -type f -name '*.xpj' ! -path '*/.*' | while IFS= read -r f; do
    t=$(stat -c %Y "$f" 2>/dev/null || echo 0)
    s=$(stat -c %s "$f" 2>/dev/null || echo 0)
    printf 'file\t%s\t%s\t%s\t%s\n' "$t" "$s" "$r" "$f"
  done
done
EOF
} | $SSH "root@$host" sh ) || { echo "Could not reach the MPC at $host over SSH."; return 2; }

printf '%s\n' "$host" > "$hostfile"
mkdir -p "$dest"

first=${roots%%:*}
tab=$(printf '\t')
new=0; same=0; failed=0; newest=0; newname=
while IFS="$tab" read -r kind t s r f; do
  case $kind in
    missing) [ -n "$watch" ] || echo "Not found on the MPC (skipped): $t"; continue ;;
    file) ;;
    *) continue ;;
  esac
  rel=${f#"$r"/}
  [ "$r" = "$first" ] || rel="$(basename "$r")/$rel"
  out="$dest/$rel"
  if [ "$t" -gt "$newest" ]; then newest=$t; newname=$rel; fi
  if [ -f "$out" ] && [ "$t" != 0 ] &&
     [ "$(stat -c %s "$out")" = "$s" ] && [ "$(stat -c %Y "$out")" = "$t" ]; then
    same=$((same + 1)); continue
  fi
  mkdir -p "$(dirname "$out")"
  if $SSH "root@$host" "cat $(q "$f")" > "$out.part" </dev/null; then
    mv "$out.part" "$out"
    [ "$t" = 0 ] || touch -d "@$t" "$out"
    echo "Copied: $rel"
    new=$((new + 1))
  else
    rm -f "$out.part"
    echo "Failed: $rel"
    failed=$((failed + 1))
  fi
done <<EOF
$list
EOF

if [ $((new + same + failed)) = 0 ]; then
  [ -z "$told" ] || return 1
  [ -z "$watch" ] || told=1
  echo "No projects (.xpj) found in: $roots"
  echo "Find where they are with: ssh root@$host \"find /media/ /nvme/ -name '*.xpj' 2>/dev/null | head\""
  echo "then add that folder: MPC_ROOTS=\"$roots:/that/folder\" sh $0"
  return 1
fi
[ -n "$watch" ] && [ "$new" = 0 ] && [ "$failed" = 0 ] && return 0
[ -z "$newname" ] || echo "Last saved on the MPC: $newname ($(date -d "@$newest" "+%Y-%m-%d %H:%M"))"
echo "$(date +%H:%M:%S) Done: $new copied, $same unchanged, $failed failed. Folder: $dest"
[ "$failed" = 0 ]
}

if [ -z "$watch" ]; then sync_once; exit; fi
echo "Watching $host every 5 seconds. Saves on the MPC now reach the editor by themselves. Ctrl+C stops."
while :; do sync_once || true; sleep 5; done
