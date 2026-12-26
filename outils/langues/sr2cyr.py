import os; os.makedirs(os.path.join(os.path.dirname(os.path.abspath(__file__)),"textes"),exist_ok=True); os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)),"textes")) # srl.txt (latin) -> sr.txt (cyrillique)
import re
A={'a':'а','b':'б','v':'в','g':'г','d':'д','đ':'ђ','e':'е','ž':'ж','z':'з','i':'и','j':'ј','k':'к','l':'л','m':'м','n':'н','o':'о','p':'п','r':'р','s':'с','t':'т','ć':'ћ','u':'у','f':'ф','h':'х','c':'ц','č':'ч','š':'ш'}
A.update({k.upper():v.upper() for k,v in list(A.items())})
G=['KickLine Soccer','Peter Charles','Petera Charlesa','Peter Charlesa','Sketchfab','CC BY 4.0','Chrome','Safari','3D','U21','TV']
def mot(w):
    w=re.sub('LJ|Lj','Љ',w); w=w.replace('lj','љ'); w=re.sub('NJ|Nj','Њ',w); w=w.replace('nj','њ'); w=re.sub('DŽ|Dž','Џ',w); w=w.replace('dž','џ')
    return ''.join(A.get(c,c) for c in w)
def ligne(l):
    if l[0]=='@' or l=='=': return l
    out=[]; 
    for p in re.split('('+'|'.join(map(re.escape,G))+r'|\{\d\||\{s\||\{\d\}|\}|(?<=\d) m\b|(?<=\}) m\b)',l):
        out.append(p if p in G or re.fullmatch(r'\{\d\||\{s\||\{\d\}|\}| m',p or '') else mot(p or ''))
    return ''.join(out)
L=open('sr.txt').read().split('\n') if not __import__('os').path.exists('srl.txt') else open('srl.txt').read().split('\n')
open('srl.txt','w').write('\n'.join(L)); open('sr.txt','w').write('\n'.join(ligne(l) if l.strip() else l for l in L))
