"""How often the decision rule in README.md gives each answer, for a known truth.

    python3 sample_size.py
"""
import math
import random
from collections import Counter

Z=2.241;random.seed(1)
def cell(p,n): return sum(random.random()<p for _ in range(n))
def diff(x,y,n):
    d=0;v=0;k=len(x)
    for a,b in zip(x,y):
        d+=(b-a)/n
        for c in (a,b):
            q=(c+1)/(n+2); v+=q*(1-q)/(n+2)
    d/=k; se=math.sqrt(v)/k; return d,d-Z*se,d+Z*se
def trial(n,k,eff):
    ps=[random.uniform(.3,.6) for _ in range(k)]
    c={g:[cell(p+e,n) for p in ps] for g,e in eff.items()}
    f=lambda a,b:diff(c[a],c[b],n)
    win=lambda t:t[0]>=.2 and t[1]>0
    RA,SA,BA,SR,BR,BS=f('A','R'),f('A','S'),f('A','B'),f('R','S'),f('R','B'),f('S','B')
    room=sum(c['A'])/(n*k)<=.7
    if room and max(RA[2],SA[2],BA[2])<.2: return 'dont'
    if win(RA) and SR[2]<.2 and BR[2]<.2: return 'rules'
    if win(SR) and win(SA) and BS[2]<.2: return 'S'
    if win(BS) and win(BA): return 'full'
    if any(map(win,(RA,SA,BA))): return 'unclear'
    return 'undecided'

truths = {"nothing helps": (0, 0, 0)}
for g in (.3, .2):
    truths |= {f"rules file +{g:.0%}": (g, g, g), f"llms.txt +{g:.0%}": (0, g, g), f"full set +{g:.0%}": (0, 0, g)}
for n, k in ((30, 4), (40, 4), (50, 4), (40, 3), (55, 3)):
    for name, (r, s, b) in truths.items():
        got = Counter(trial(n, k, dict(A=0, R=r, S=s, B=b)) for _ in range(4000))
        print(f"{k} tasks x {n}, {name}: " + ", ".join(f"{a} {c / 40:.0f}%" for a, c in got.most_common()))
