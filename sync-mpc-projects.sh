#!/bin/sh
# sync-mpc-projects.sh - copy the MPC's project files (.xpj) into the
# "MPC projects" folder next to this script, over SSH, and your own MIDI Learn
# files (.xmm) into "MPC projects/Midi Learn".
#
#   sh sync-mpc-projects.sh 192.168.1.50   first time: give the MPC's IP address
#   sh sync-mpc-projects.sh                after that it remembers the address
#   sh sync-mpc-projects.sh --watch        keep checking every 5 seconds (Ctrl+C stops)
#
# One way only: it reads from the MPC and never changes anything there.
# It copies only new or changed files and never deletes anything here.
# The MPC needs SSH on (Developer panel); it logs in as root.
#
# Projects are looked for in "/media/MPC SSD/TRACKS" (a drive the MPC shows as
# "MPC SSD") and "/nvme/MPC Documents" (internal storage). Drives show up under
# /media/<name as the MPC shows it>. To look elsewhere, set MPC_ROOTS to a list
# separated by colons:
#   MPC_ROOTS="/media/MY SD/Projects:/nvme/MPC Documents" sh sync-mpc-projects.sh
#
# MIDI Learn files: only your own, from "/nvme/MPC Documents/Midi Learn" (set
# MPC_MIDILEARN for another folder); the MPC's factory mappings are never copied.
# The script also says which mapping the MPC has active (MidiLearnPreviousMapping
# in its settings; the settings file itself is only read, never copied), and
# writes its name to "Midi Learn/active.txt", so the editor uses that mapping.

set -eu

here=$(cd "$(dirname "$0")" && pwd)
dest="$here/MPC projects"
mldest="$dest/Midi Learn"
hostfile="$here/.mpc-host"
roots=${MPC_ROOTS:-/media/MPC SSD/TRACKS:/nvme/MPC Documents}
midilearn=${MPC_MIDILEARN:-/nvme/MPC Documents/Midi Learn}
settings=/data/Settings/MPC/MPC.settings

watch=; told=; lastactive=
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

# copy_file <mtime> <size> <path on the MPC> <local file> <name to show>
# Prints what it did; returns 0 copied, 1 failed, 3 unchanged.
copy_file() {
  if [ -f "$4" ] && [ "$1" != 0 ] &&
     [ "$(stat -c %s "$4")" = "$2" ] && [ "$(stat -c %Y "$4")" = "$1" ]; then
    return 3
  fi
  mkdir -p "$(dirname "$4")"
  if $SSH "root@$host" "cat $(q "$3")" > "$4.part" </dev/null; then
    mv "$4.part" "$4"
    [ "$1" = 0 ] || touch -d "@$1" "$4"
    echo "Copied: $5"
    return 0
  fi
  rm -f "$4.part"
  echo "Failed: $5"
  return 1
}

sync_once() {
[ -n "$watch" ] || echo "Looking for projects and MIDI Learn files on $host ..."
# Runs in the MPC's BusyBox sh: lists the projects, the user .xmm files, and the active mapping.
list=$( { printf 'ROOTS=%s\nML=%s\nSET=%s\n' "$(q "$roots")" "$(q "$midilearn")" "$(q "$settings")"; cat <<'EOF'
IFS=:
for r in $ROOTS; do
  if [ ! -d "$r" ]; then printf 'missing\t%s\n' "$r"; continue; fi
  find "$r" -type f -name '*.xpj' ! -path '*/.*' | while IFS= read -r f; do
    t=$(stat -c %Y "$f" 2>/dev/null || echo 0)
    s=$(stat -c %s "$f" 2>/dev/null || echo 0)
    printf 'file\t%s\t%s\t%s\t%s\n' "$t" "$s" "$r" "$f"
  done
done
unset IFS
if [ -d "$ML" ]; then
  find "$ML" -type f -name '*.xmm' ! -path '*/.*' | while IFS= read -r f; do
    t=$(stat -c %Y "$f" 2>/dev/null || echo 0)
    s=$(stat -c %s "$f" 2>/dev/null || echo 0)
    printf 'xmm\t%s\t%s\t%s\t%s\n' "$t" "$s" "$ML" "$f"
  done
else
  printf 'nomidilearn\t%s\n' "$ML"
fi
if [ -r "$SET" ]; then
  a=$(grep 'MidiLearnPreviousMapping' "$SET" 2>/dev/null | head -n 1)
  [ -z "$a" ] || printf 'active\t%s\n' "$a"
fi
EOF
} | $SSH "root@$host" sh ) || { echo "Could not reach the MPC at $host over SSH."; return 2; }

printf '%s\n' "$host" > "$hostfile"
mkdir -p "$dest"

first=${roots%%:*}
tab=$(printf '\t')
new=0; same=0; failed=0; newest=0; newname=
mlnew=0; mlsame=0; mlfailed=0; active=
while IFS="$tab" read -r kind t s r f; do
  case $kind in
    missing) [ -n "$watch" ] || echo "Not found on the MPC (skipped): $t"; continue ;;
    nomidilearn) [ -n "$watch" ] || echo "No MIDI Learn folder on the MPC (skipped): $t"; continue ;;
    active) active=$t; continue ;;
    file)
      rel=${f#"$r"/}
      [ "$r" = "$first" ] || rel="$(basename "$r")/$rel"
      if [ "$t" -gt "$newest" ]; then newest=$t; newname=$rel; fi
      rc=0; copy_file "$t" "$s" "$f" "$dest/$rel" "$rel" || rc=$?
      case $rc in 0) new=$((new + 1)) ;; 3) same=$((same + 1)) ;; *) failed=$((failed + 1)) ;; esac ;;
    xmm)
      rel=${f#"$r"/}
      rc=0; copy_file "$t" "$s" "$f" "$mldest/$rel" "Midi Learn/$rel" || rc=$?
      case $rc in 0) mlnew=$((mlnew + 1)) ;; 3) mlsame=$((mlsame + 1)) ;; *) mlfailed=$((mlfailed + 1)) ;; esac ;;
  esac
done <<EOF
$list
EOF

# The active mapping, as the settings line names it: the .xmm file name if there is one.
if [ -n "$active" ]; then
  name=$(printf '%s\n' "$active" | sed -n 's|.*[/"\\>:=]\([^/"\\<>:=]*\.xmm\).*|\1|p' | head -n 1 | sed 's/^[[:space:]]*//')
  [ -n "$name" ] || name=$(printf '%s\n' "$active" | sed 's/^[[:space:]]*//; s/[[:space:]]*$//')
  if [ "$name" != "$lastactive" ]; then echo "Active MIDI Learn mapping on the MPC: $name"; lastactive=$name; fi
  # For the editor: the active mapping's name in Midi Learn/active.txt (written only when it changes).
  case $name in
    *.xmm) [ "$(cat "$mldest/active.txt" 2>/dev/null || true)" = "$name" ] ||
             { mkdir -p "$mldest"; printf '%s\n' "$name" > "$mldest/active.txt"; } ;;
  esac
fi

if [ $((new + same + failed)) = 0 ]; then
  if [ -z "$told" ]; then
    [ -z "$watch" ] || told=1
    echo "No projects (.xpj) found in: $roots"
    echo "Find where they are with: ssh root@$host \"find /media/ /nvme/ -name '*.xpj' 2>/dev/null | head\""
    echo "then add that folder: MPC_ROOTS=\"$roots:/that/folder\" sh $0"
  fi
  [ $((mlnew + mlfailed)) != 0 ] || return 1
fi
[ -n "$watch" ] && [ $((new + failed + mlnew + mlfailed)) = 0 ] && return 0
[ -z "$newname" ] || echo "Last saved on the MPC: $newname ($(date -d "@$newest" "+%Y-%m-%d %H:%M"))"
echo "$(date +%H:%M:%S) Done: $new copied, $same unchanged, $failed failed. Folder: $dest"
[ $((mlnew + mlsame + mlfailed)) = 0 ] ||
  echo "MIDI Learn: $mlnew copied, $mlsame unchanged, $mlfailed failed. Folder: $mldest"
[ "$failed" = 0 ] && [ "$mlfailed" = 0 ]
}

if [ -z "$watch" ]; then sync_once; exit; fi
echo "Watching $host every 5 seconds. Saves on the MPC now reach the editor by themselves. Ctrl+C stops."
while :; do sync_once || true; sleep 5; done
