"""Rebuild the analysis windows from public Mapzen Terrarium PNG tiles."""
import hashlib, io, json, math, pathlib, urllib.request
from functools import lru_cache
from PIL import Image
BASE = "https://s3.amazonaws.com/elevation-tiles-prod/terrarium"
Z, N, STEP = 12, 64, 40
TOTAL = 256 * 2**Z
SITES = [("erfoud", "Erfoud", "Morocco",31.438,-4.234),
         ("atacama","San Pedro de Atacama","Chile",-22.911,-68.202)]
sources={}
@lru_cache(maxsize=32)
def tile(tx, ty):
    url = f"{BASE}/{Z}/{tx}/{ty}.png"
    with urllib.request.urlopen(url, timeout=16) as response:
        data = response.read()
    sources[url]=hashlib.sha256(data).hexdigest()
    return Image.open(io.BytesIO(data)).convert("RGB")
def pix(x,y):
    tx, px=divmod(x,256); ty, py=divmod(y,256)
    red,green,blue=tile(tx,ty).getpixel((px,py))
    return red*256+green+blue/256-32768
def sample(x,y):
    x0,y0=math.floor(x), math.floor(y)
    a,b=x-x0,y-y0
    return (1-b)*((1-a)*pix(x0,y0)+a*pix(x0+1,y0))+b*((1-a)*pix(x0,y0+1)+a*pix(x0+1,y0+1))
out=[]
for ident,name,country,lat,lon in SITES:
    a=math.radians(lat)
    x=(lon+180)/360*TOTAL-0.5
    y=(1-math.asinh(math.tan(a))/math.pi)/2*TOTAL-0.5
    local_m=2*math.pi*6378137/TOTAL*math.cos(a)
    sources.clear(); tile.cache_clear()
    vals=[round(sample(x+(i-(N-1)/2)*STEP/local_m,y+(j-(N-1)/2)*STEP/local_m),2) for j in range(N) for i in range(N)]
    out.append(dict(id=ident,name=name,country=country,lat=lat,lon=lon,size=N,cell=STEP,elevation=vals,source_tiles=dict(sources)))
p=pathlib.Path(__file__).resolve().parent/"terrain.json"
p.parent.mkdir(parents=True,exist_ok=True)
p.write_text(json.dumps(out,separators=(",",":"))+"\n")
print([(s["name"],min(s["elevation"]),max(s["elevation"]),len(s["source_tiles"])) for s in out])
