#!/usr/bin/env python3
# SPDX-License-Identifier: AGPL-3.0-or-later
# Copyright (C) 2026 WittyWilla and contributors
"""Cuts Inter down to the letters the site uses, so the font a first visit loads is small.

    pip install fonttools brotli
    python tools/fonts/subset.py <folder with rsms/inter's InterVariable.woff2 and InterVariable-Italic.woff2>

Writes fonts/InterVariable.woff2 and fonts/InterVariable-Italic.woff2. Every weight stays (it is still a
variable font), and the features the site's CSS asks for. Kept: Latin, Latin-1, Latin Extended-A and B, Vietnamese additions, general punctuation,
currency, arrows, the mathematical signs prose uses, box and shape marks. Anything else falls back to
the system's font. Inter is under the SIL Open Font License (fonts/Inter-OFL.txt), which allows this.
"""
import os, sys
from fontTools import subset

RANGES = ('U+0020-007E,U+00A0-024F,U+0259,U+02B9-02DD,U+0300-036F,U+1E00-1EFF,U+2000-206F,U+2070-209F,'
          'U+20A0-20BF,U+2100-214F,U+2150-218F,U+2190-21FF,U+2200-222B,U+2248,U+2260-2265,U+2318,U+2325,'
          'U+23CE,U+2500-257F,U+25A0-25FF,U+2600-2605,U+2713-2717,U+27F5-27FA,U+FEFF,U+FFFD')

# What style/site.css turns on (cv11, ss01, ss03, tabular numbers) and what a browser uses by itself.
FEATURES = 'kern,liga,calt,ccmp,locl,mark,mkmk,case,frac,sups,subs,numr,dnom,tnum,cv11,ss01,ss03'

def main():
    src = sys.argv[1]
    out = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'fonts')
    for name in ('InterVariable.woff2', 'InterVariable-Italic.woff2'):
        dst = os.path.join(out, name)
        subset.main([os.path.join(src, name), f'--unicodes={RANGES}', f'--layout-features={FEATURES}', '--flavor=woff2',
                     '--no-hinting', '--name-IDs=*', f'--output-file={dst}.tmp'])
        os.replace(dst + '.tmp', dst)
        print(name, os.path.getsize(dst) // 1024, 'KB')

if __name__ == '__main__':
    main()
