"""Generate the seamless, linear material channels used by finishes.js.

Run with Python, numpy, scipy and Pillow. No source photos are required.
"""
from pathlib import Path

import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter, map_coordinates
from scipy.spatial import cKDTree

out = Path(__file__).resolve().parents[1] / "assets/detail"
rng = np.random.default_rng(570811)
tau = 2 * np.pi
sin, cos, exp = np.sin, np.cos, np.exp


def noise(sy, sx):
    a = gaussian_filter(rng.normal(size=x.shape), (sy, sx), mode="wrap")
    return (a - a.mean()) / a.std()


def tile(name, *fields):
    a = np.stack(fields, axis=2)
    data = (np.clip(a, 0, 1) * 255 + .5).astype("uint8")
    Image.fromarray(data).save(out / (name + ".webp"), lossless=True, method=6)


# Steel. Brushed finish, weathering, and a separate breaker for chips and cuts.
y, x = np.mgrid[:256, :512]
brushed = .5 + .125*noise(.33, 41) + .085*noise(.36, 7) + .06*noise(2.1, 68)
oxide = .5 + .107*noise(22, 31) + .065*noise(7, 9) + .056*noise(2, 4) + .062*noise(.42, .63)
peel = .52 + .14*noise(1.92, 2.1) + .094*noise(.39, .56)
for i in range(78):
    u = (x + rng.uniform(0, 512)) % 512 - 256
    v = (y + rng.uniform(0, 256)) % 256 - 128
    a = rng.normal(0, .17)
    w, h = rng.uniform(7, 64), rng.uniform(.31, 1.42)
    core = (u/w)**2 + ((v+a*u)/h)**2
    peel -= .81*exp(-core)
    brushed += .34*exp(-((u/w)**2 + ((v+a*u-1)/.52)**2))
tile("steel-grain", brushed, oxide, peel)

# Quarter and flat sawn boards. Bend the annual rings around knots before
# cutting the finer pores, checks and lines of exposed latewood.
arc = y + 2.8*noise(35, 68) + .41*noise(6, 19) + .12*noise(1.4, 3)
knot = np.zeros_like(arc)
for a,b,w,h in [(73,42,32,12),(264,161,43,15),(453,217,12,6),(353,29,19,8)]:
    u = ((x-a+256) % 512-256) / w
    v = ((y-b+128) % 256-128) / h
    r = np.hypot(u,v)
    arc -= h*1.29*v*exp(-r*r*.29)
    knot += (.61+.24*cos(r*24))*exp(-r*r*1.7)
ring = np.mod(arc/256*28 + .16*noise(21, 37),1)
vein = exp(-((ring-.79)/.089)**2)
pore = map_coordinates(noise(.19, 11), [arc,x], mode="grid-wrap", order=1)
cuts = np.zeros_like(arc)
for _ in range(17):
    u=(x+rng.random()*512)%512-256
    v=(arc+rng.random()*256+.7*sin(u*.018)+128)%256-128
    cuts += exp(-(v/rng.uniform(.29,.92))**2-(u/rng.uniform(18,90))**2)
density=.582-.176*vein-.065*sin(tau*(ring+.34))+.08*pore+.067*noise(2,56)-knot-.42*cuts
rub=.50+.13*noise(16,27)+.061*noise(4,13)+.055*noise(.51,.82)
tile("cedar-grain",density,rub,.5+1.45*(np.roll(density,1,axis=0)-density))

# One repeat for the textile swatches. Full-resolution channels are
# especially useful for the fine ridges on leather seen in side light.
y, x = np.mgrid[:256,:256]
u = x+.18*noise(1.9,2)
v = y+.18*noise(2,1.9)
twist = (abs(u%32-16)-8)*.54
wool=.5+.211*sin(tau*(twist+v)/4)+.097*cos(tau*u/3.2)+.105*noise(.29,.39)+.043*noise(6,8)
warp, weft = cos(tau*u/5.33333333),cos(tau*v/5.33333333)
basket=.52+.166*(warp+weft)+.165*cos(tau*u/10.66666667)*cos(tau*v/10.66666667)+.065*noise(.38,.25)
d=cKDTree(rng.random((1950,2))*256,boxsize=256).query(np.stack([u%256,v%256],2),k=2)[0]
skin=.577-.231*exp(-((d[:,:,1]-d[:,:,0])/.91)**2)+.062*noise(2,1.2)+.051*noise(.31,.32)
for n in [211,347]:
    d=cKDTree(rng.random((n,2))*256,boxsize=256).query(np.stack([(u+.6*noise(4,3))%256,v%256],2),k=2)[0]
    skin-=.12*exp(-((d[:,:,1]-d[:,:,0])/1.28)**2)
tile("tailoring",wool,basket,skin)
