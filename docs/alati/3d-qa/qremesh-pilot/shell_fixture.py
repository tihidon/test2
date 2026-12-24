"""Deterministic synthetic thick-walled shell proxy, not a game asset."""
import math

def generate_shell():
    nlon,nlat=40,16
    vertices=[];faces=[];rings=[]
    for layer,(rx,ry,rz) in enumerate(((1.2,.9,.9),(1.08,.78,.78))):
        start=len(vertices);vertices.append((0,0,rz));local=[]
        end=math.acos(-.38/rz)
        for j in range(1,nlat+1):
            t=end*j/nlat;local.append(len(vertices))
            for i in range(nlon):
                p=2*math.pi*i/nlon
                vertices.append((rx*math.sin(t)*math.cos(p),ry*math.sin(t)*math.sin(p),rz*math.cos(t)))
        def add(a,b,c):faces.append((a,c,b) if layer else (a,b,c))
        for i in range(nlon):add(start,local[0]+i,local[0]+(i+1)%nlon)
        for k in range(nlat-1):
            for i in range(nlon):
                a=local[k]+i;b=local[k]+(i+1)%nlon;d=local[k+1]+i;c=local[k+1]+(i+1)%nlon
                add(a,d,c);add(a,c,b)
        rings.append(local[-1])
    for i in range(nlon):
        a=rings[0]+i;b=rings[0]+(i+1)%nlon;c=rings[1]+(i+1)%nlon;d=rings[1]+i
        faces.extend(((b,a,d),(b,d,c)))
    def fmt(x):return f'{0.0 if abs(x)<5e-10 else x:.8f}'
    return ('# Synthetic thick shell aperture fixture\n'+''.join('v '+' '.join(map(fmt,p))+'\n' for p in vertices)+''.join('f '+' '.join(str(i+1) for i in p)+'\n' for p in faces)).encode('ascii')

if __name__=='__main__':
    import hashlib
    print(len(generate_shell()),hashlib.sha256(generate_shell()).hexdigest())
