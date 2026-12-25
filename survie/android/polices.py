# Met les polices dans l'appli : index.html ne dépend plus du réseau.
import re,sys,urllib.request,pathlib
d=pathlib.Path(sys.argv[1]);p=d/'index.html';t=p.read_text();m=re.search(r'<link href="(https://fonts\.googleapis\.com/[^"]+)"[^>]*>',t)
lis=lambda u:urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 Chrome/130 Mobile Safari/537.36'}),timeout=30).read()
css='';n=0
for sous,bloc in re.findall(r'/\* ([\w-]+) \*/\s*(@font-face \{.*?\})',lis(m[1].replace('&amp;','&')).decode(),re.S):
    if sous not in('latin','latin-ext'):continue
    u=re.search(r'url\((.*?)\)',bloc)[1];(d/'polices'/f'{n}.woff2').write_bytes(lis(u));css+=bloc.replace(u,f'polices/{n}.woff2')+'\n';n+=1
assert n>=5,n
p.write_text(t.replace(m[0],'<style>\n'+css+'</style>'));print(n,'polices')
