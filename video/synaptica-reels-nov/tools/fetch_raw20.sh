set -u
D=/tmp/claude-0/-home-user-ITPUSORAUTOMATIIOOON/f72d7cae-7018-51a6-a352-1ddcdc7e1b79/scratchpad/raw20/src
cd "$D"
fetch() { n=$1; id=$2; size=$3
  for a in 1 2 3 4 5; do
    curl -sSL --retry 4 --retry-delay 5 -C - -o "$n" "https://drive.usercontent.google.com/download?id=$id&export=download&confirm=t" 2>>"$n.err"
    got=$(stat -c %s "$n" 2>/dev/null || echo 0)
    [ "$got" = "$size" ] && { echo "OK $n $got"; return 0; }
    echo "retry $n ($got/$size)"; sleep $((a*5))
  done; echo "FAIL $n"; }
export -f fetch
cat <<'L' | xargs -P 4 -L 1 bash -c 'fetch "$0" "$1" "$2"'
0300.MP4 1b82oKHj6uYqyP23IS_BW1xcWLNQL54LN 1756677433
0301.MP4 17PsRc9t6TeGvgYN-jr_4vjQqSmcnm7FR 93454292
0302.MP4 1L_Z7SKV2z2NfxKCbJjNVosy7It6I01l6 157265404
0303.MP4 15E5nmDQ3PIXjVqm4MZFdEZKU7E80VzXS 1257685354
0304.MP4 10USzVpprgOkheVgmCuYA7ymWxIp_69wb 775977954
0306.MP4 1SFm1_AD1FQJZI9_DLoL04iKC-77WMFMm 519297825
0307.MP4 1NTWb13HE4S91pvfu1J823_HtcDK606L8 958788286
0309.MP4 1zGJPhqGc9lw8MpfeugM5fxvFR0NN3Tc4 606965256
0310.MP4 1DUYrxXiPp-xGIagByiXbpCrPSVY789Pe 1936661457
0311.MP4 1EeGZdyBsq4HmHv6PwxP8jBdqeZe4N-4e 1035612428
0312.MP4 1FqcFX9f-Kb3FNabFxEaArRsIXKuEF-Yy 1286440739
L
echo ALLDONE
