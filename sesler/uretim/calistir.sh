#!/bin/sh
# Hazır Python (numpy+scipy+ses paketleri) ile çalıştırır: sh calistir.sh efekt.py --tayf
A="${SES_ARACLARI:-$HOME/ses-araclari}"; PYTHONUTF8=1 "$A/araclar/comfy/ComfyUI_windows_portable/python_embeded/python.exe" -c "import sys,runpy;sys.path[:0]=[r'$(cygpath -m "$(dirname "$0")")',r'$(cygpath -m "$A")/ses_tts/ek'];sys.argv=sys.argv[1:];runpy.run_path(r'$(cygpath -m "$(dirname "$0")")/'+sys.argv[0],run_name='__main__')" "$@"
