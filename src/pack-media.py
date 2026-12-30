"""Optional lossless JPEG packing. Run from the project root with jpegtran and Pillow.
Keeps original assets. The build only uses copies that match their source hashes.
"""
from pathlib import Path
import hashlib, io, json, subprocess
from PIL import Image, ImageChops

def digest(data):
    return hashlib.sha256(data).hexdigest()

folder = Path('src/packed')
folder.mkdir(exist_ok=True)
catalog = Path('src/games.json').read_bytes()
games = json.loads(catalog)
manifest = {'catalog': digest(catalog), 'files': {}}
total = 0
for path in sorted(Path('art').glob('*.jpg')):
    if path.name in ('films.jpg','games.jpg'):
        continue
    raw = path.read_bytes()
    jpeg = raw
    original = Image.open(io.BytesIO(raw))
    used = []
    if path.stem.startswith('games'):
        # The 6x6 sheets have 192x128 cells. Keep the widest crop for each
        # game, including its chroma interpolation border and the demo screen.
        assert original.size == (1152,768)
        for k in range(36):
            col, row = k%6, k//6
            key = path.stem[-1]+str(k).zfill(2)
            consoles = {m['kind'] for m in games if m['art']==key}
            x,y = 192*col,128*row
            pad = 0 if 'Super NES' in consoles or key=='003' else 32 if consoles else 96
            if pad < 96:
                margin = 4 if pad==0 else 44
                used.append((x+margin,y+2,x+192-margin,y+126))
            for left,width in ([(x,192)] if pad==96 else [(x,pad),(x+192-pad,pad)] if pad else []):
                rect = f'{width}x128+{left}+{y}'
                jpeg = subprocess.run(['jpegtran','-wipe',rect],input=jpeg,stdout=subprocess.PIPE,check=True).stdout
    else:
        used = [(0,0,*original.size)]
    packed = subprocess.run(['jpegtran','-copy','none','-progressive'],input=jpeg,stdout=subprocess.PIPE,check=True).stdout
    check = Image.open(io.BytesIO(packed))
    assert original.size == check.size
    for rect in used:
        assert ImageChops.difference(original.crop(rect),check.crop(rect)).getbbox() is None, (path,rect)
    if len(packed)<len(raw):
        (folder/path.name).write_bytes(packed)
        manifest['files'][path.name] = [digest(raw),digest(packed)]
        print(path.name,len(raw),len(packed))
        total+=len(raw)-len(packed)
(folder/'manifest.json').write_text(json.dumps(manifest,indent=2)+'\n')
print('Bytes saved:',total)
