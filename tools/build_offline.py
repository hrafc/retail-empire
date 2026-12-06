"""Generate a no-network single-file edition from the game's source modules."""
from pathlib import Path
import re
root=Path(__file__).resolve().parents[1]
engine=(root/'js/engine.js').read_text(encoding='utf-8')
names=re.findall(r'export class (\w+)',engine)+['RepeatWrapping','SRGBColorSpace','ACESFilmicToneMapping','DoubleSide','PCFSoftShadowMap']
parts=['const Fallback=(()=>{'+engine.replace('export ','')+';return {'+','.join(names)+'}})();\nconst offline=async()=>Fallback;let T=Fallback,rendererName="Offline WebGL renderer";']
for name in ['products','pathfinding','world']:
    s=(root/f'js/{name}.js').read_text(encoding='utf-8')
    parts.append(re.sub(r'^import[^\n]*\n','',s,flags=re.M).replace('export ',''))
main=(root/'js/main.js').read_text(encoding='utf-8')
main=main[main.index('const $='):]
main=main.replace("if('serviceWorker'in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('./sw.js').catch(()=>{});",'')
parts.append(main)
html=(root/'index.html').read_text(encoding='utf-8')
html=html.replace('<script>if(location.protocol===\'file:\')location.replace(\'PLAY-OFFLINE.html\');</script>','')
html=html.replace('<link rel="stylesheet" href="css/style.css">','<style>'+(root/'css/style.css').read_text(encoding='utf-8')+'</style>').replace('<link rel="manifest" href="manifest.json">','')
html=html.replace('<script type="module" src="js/main.js"></script>','<script type="module">\n'+'\n'.join(parts).replace('</script','<\\/script')+'\n</script>')
(root/'PLAY-OFFLINE.html').write_text(html,encoding='utf-8')
print('Wrote PLAY-OFFLINE.html')
