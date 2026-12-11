"""Actual Blender retopology A/B, independent stages; verifier never imports addon."""
import bpy,bmesh,numpy as np,random,bisect,hashlib,json,math,pathlib,sys,time,os
from mathutils import Vector
from mathutils.bvhtree import BVHTree
mode=sys.argv[sys.argv.index("--")+1]
C=json.loads(pathlib.Path("/scripts/contract.json").read_text())
out=pathlib.Path("/out")
R={"stage":mode,"blender":bpy.app.version_string,"scope":C["scope"],"status":"RUNNING"}
def sha(data):return hashlib.sha256(data).hexdigest()
def save(): (out/"result.json").write_text(json.dumps(R,indent=2,allow_nan=False))
def need(ok,message):
    if not ok:raise RuntimeError(message)
def finish(result,label):need("FINISHED" in result,label+": "+str(result))
def clear():
    for o in list(bpy.data.objects):bpy.data.objects.remove(o,do_unlink=True)
def activate(o):
    bpy.ops.object.select_all(action="DESELECT");o.select_set(True);bpy.context.view_layer.objects.active=o
def create(name,v,f):
    m=bpy.data.meshes.new(name);m.from_pydata(v,[],f);m.update()
    need(not m.validate(verbose=False,clean_customdata=False),"Mesh required validation repair")
    o=bpy.data.objects.new(name,m);bpy.context.collection.objects.link(o)
    return o
def generate():
    if C.get("fixture")=="shell":
        sys.path.insert(0,"/scripts")
        from shell_fixture import generate_shell
        raw=generate_shell();need(sha(raw)==C["source_sha256"],"Locked shell source mismatch")
        return raw
    nlon,nlat=40,28;v=[[0.,0.,.61]]
    for j in range(1,nlat):
        t=np.pi*j/nlat
        for i in range(nlon):
            p=2*np.pi*i/nlon;x=np.sin(t)*np.cos(p);y=np.sin(t)*np.sin(p);z=np.cos(t)
            v.append([1.25*x+.13*z*z,.71*y*(1+.12*x),.61*z+.12*x*x])
    v.append([0.,0.,-.61]);f=[];last=len(v)-1
    for i in range(nlon):f.append([0,1+i,1+(i+1)%nlon])
    for j in range(nlat-2):
        for i in range(nlon):
            a=1+j*nlon+i;b=1+j*nlon+(i+1)%nlon;c=b+nlon;d=a+nlon
            f.extend([[a,d,c],[a,c,b]])
    k=1+(nlat-2)*nlon
    for i in range(nlon):f.append([last,k+(i+1)%nlon,k+i])
    raw=("# Snail City QA synthetic static proxy, not a character asset\n"+"".join(f"v {x:.10f} {y:.10f} {z:.10f}\n" for x,y,z in v)+"".join("f "+" ".join(str(i+1) for i in p)+"\n" for p in f)).encode()
    need(sha(raw)==C["source_sha256"],"Locked source mismatch")
    return raw
def parse(raw):
    need(len(raw)<=4_000_000,"OBJ exceeds LAB cap")
    v=[];f=[]
    for line in raw.decode("ascii").splitlines():
        if not line or line.startswith("#"):continue
        w=line.split()
        if w[0]=="v":
            need(len(w)==4,"Invalid vertex line")
            q=tuple(float(x) for x in w[1:]);need(all(math.isfinite(x) and abs(x)<=100 for x in q),"Nonfinite or extreme vertex")
            v.append(q)
        elif w[0]=="f":
            need(4<=len(w)<=65,"Unsupported polygon")
            q=tuple(int(x)-1 for x in w[1:]);need(min(q)>=0 and len(q)==len(set(q)),"Invalid polygon indices")
            f.append(q)
        else:raise ValueError("Unsupported OBJ record")
    need(0<len(v)<=100_000 and 0<len(f)<=100_000 and max(max(x) for x in f)<len(v),"Invalid mesh size/index")
    return v,f
def snap(o):
    me=o.data;me.calc_loop_triangles()
    return [v.co.copy() for v in me.vertices],[tuple(p.vertices) for p in me.polygons],[tuple(p.vertices) for p in me.loop_triangles]
def objbytes(S):
    v,f,t=S
    return ("# Actual Blender remesher output\n"+"".join(f"v {x:.10g} {y:.10g} {z:.10g}\n" for x,y,z in v)+"".join("f "+" ".join(str(i+1) for i in p)+"\n" for p in f)).encode("ascii")
def topo(S):
    v,f,t=S
    bm=bmesh.new()
    for p in v:bm.verts.new(p)
    bm.verts.ensure_lookup_table()
    for face in f:bm.faces.new([bm.verts[i] for i in face])
    bm.normal_update()
    diag=(Vector(tuple(max(p[k] for p in v) for k in range(3)))-Vector(tuple(min(p[k] for p in v) for k in range(3)))).length
    need(diag>0,"Zero diagonal")
    unseen=set(bm.verts);components=0
    while unseen:
        stack=[unseen.pop()];components+=1
        while stack:
            q=stack.pop()
            for e in q.link_edges:
                other=e.other_vert(q)
                if other in unseen:unseen.remove(other);stack.append(other)
    bad_links=0
    for vert in bm.verts:
        adj={}
        for face in vert.link_faces:
            loop=next(l for l in face.loops if l.vert==vert)
            a,b=loop.link_loop_prev.vert,loop.link_loop_next.vert
            adj.setdefault(a,[]).append(b);adj.setdefault(b,[]).append(a)
        if not adj or any(len(x)!=2 for x in adj.values()):bad_links+=1;continue
        unseen2=set(adj);stack=[unseen2.pop()]
        while stack:
            for x in adj[stack.pop()]:
                if x in unseen2:unseen2.remove(x);stack.append(x)
        if unseen2:bad_links+=1
    res={"vertices":len(v),"faces":len(f),"triangles":len(t),"quads":sum(len(x)==4 for x in f),"boundary_edges":sum(len(e.link_faces)==1 for e in bm.edges),"nonmanifold_edges":sum(len(e.link_faces) not in (1,2) for e in bm.edges),"near_zero_faces":sum(p.calc_area()<=1e-12*diag*diag for p in bm.faces),"winding_errors":sum(len(e.link_faces)==2 and not e.is_contiguous for e in bm.edges),"components":components,"bad_vertex_links":bad_links,"duplicate_faces":len(f)-len({tuple(sorted(p)) for p in f}),"signed_volume":bm.calc_volume(signed=True),"diagonal":diag}
    bm.free();return res
def valid(x):
    return x["components"]==1 and x["signed_volume"]>0 and all(x[k]==0 for k in ("boundary_edges","nonmanifold_edges","near_zero_faces","winding_errors","duplicate_faces","bad_vertex_links"))
def samples(S,seed):
    v,f,t=S;weights=[];total=0
    for i,j,k in t:
        total+=(v[j]-v[i]).cross(v[k]-v[i]).length*.5;weights.append(total)
    need(total>0,"Zero area")
    rng=random.Random(seed);pts=[]
    for _ in range(C["samples_per_direction"]):
        i,j,k=t[min(bisect.bisect_left(weights,rng.random()*total),len(t)-1)]
        s=math.sqrt(rng.random());q=rng.random();pts.append(v[i]*(1-s)+v[j]*(s*(1-q))+v[k]*(s*q))
    ids=set()
    for axis in range(3):
        ids.add(min(range(len(v)),key=lambda i:v[i][axis]));ids.add(max(range(len(v)),key=lambda i:v[i][axis]))
    return pts+[v[i] for i in sorted(ids)]
def compare(A,B,p95limit,maxlimit):
    ta,tb=topo(A),topo(B)
    aa=BVHTree.FromPolygons(A[0],A[2],all_triangles=True);bb=BVHTree.FromPolygons(B[0],B[2],all_triangles=True)
    da=[bb.find_nearest(p)[3]/ta["diagonal"] for p in samples(A,321)]
    db=[aa.find_nearest(p)[3]/ta["diagonal"] for p in samples(B,654)]
    p95=float(max(np.quantile(da,.95),np.quantile(db,.95)));mx=float(max(max(da),max(db)))
    fail=[]
    if not valid(ta):fail.append("source_topology")
    if not valid(tb):fail.append("candidate_topology")
    if p95>p95limit:fail.append("surface_p95")
    if mx>maxlimit:fail.append("surface_max")
    return {"source":ta,"candidate":tb,"p95":p95,"sampled_max":mx,"samples":[len(da),len(db)],"failures":fail}
def aperture(S):
    if C.get("fixture")!="shell":return None
    V,F,T=S
    tree=BVHTree.FromPolygons(V,T,all_triangles=True)
    cfg=C["aperture"];z0=-1.5
    def hit(x,y):
        p,_,_,_=tree.ray_cast(Vector((x,y,z0)),Vector((0,0,1)),4.0)
        return None if p is None else float(p.z)
    clear=[hit(x,y) for x in cfg["clear_xy"] for y in cfg["clear_xy"]]
    outer=math.sqrt(1-(cfg["rim_z"]/.9)**2);inner=math.sqrt(1-(cfg["rim_z"]/.78)**2)
    rim=[]
    for i in range(cfg["rim_rays"]):
        p=2*math.pi*i/cfg["rim_rays"]
        rim.append(hit((1.2*outer+1.08*inner)*.5*math.cos(p),(.9*outer+.78*inner)*.5*math.sin(p)))
    clear_ok=all(z is not None and z>=cfg["clear_min_z"] for z in clear)
    rim_ok=all(z is not None and cfg["rim_min_z"]<=z<=cfg["rim_max_z"] for z in rim)
    return {"clear_hits_z":clear,"rim_hits_z":rim,"clear_pass":clear_ok,"rim_pass":rim_ok,"pass":clear_ok and rim_ok}
def plugged_control(S):
    v,f,t=S
    newv=list(v)+[Vector((-0.5,-0.5,-.38)),Vector((.5,-.5,-.38)),Vector((.5,.5,-.38)),Vector((-.5,.5,-.38))]
    n=len(v)
    return aperture((newv,list(f)+[(n,n+1,n+2),(n,n+2,n+3)],list(t)+[(n,n+1,n+2),(n,n+2,n+3)]))
def load_obj(path,name):
    return create(name,*parse(path.read_bytes()))
def roundtrip(o,label):
    for p in o.data.polygons:p.use_smooth=True
    o.data.update();activate(o)
    path=out/(label+".glb")
    finish(bpy.ops.export_scene.gltf(filepath=str(path),export_format="GLB",use_selection=True,export_animations=False),"GLB export")
    before=set(bpy.data.objects)
    finish(bpy.ops.import_scene.gltf(filepath=str(path)),"GLB import")
    new=[o for o in bpy.data.objects if o not in before];meshes=[o for o in new if o.type=="MESH"];need(len(meshes)==1,"Expected one reimported mesh")
    q=meshes[0];bpy.context.view_layer.update()
    S=snap(q);S=([q.matrix_world @ p for p in S[0]],S[1],S[2])
    res=compare(snap(o),S,C["roundtrip_limit"],C["roundtrip_limit"])
    ap=aperture(S)
    for x in new:bpy.data.objects.remove(x,do_unlink=True)
    return {"bytes":path.stat().st_size,"sha256":sha(path.read_bytes()),"comparison":res,"aperture":ap}
try:
    need(bpy.app.version_string.startswith(C["blender_version"]),"Unexpected Blender version")
    status=pathlib.Path("/proc/self/status").read_text().splitlines()
    caps=next(s.split()[1] for s in status if s.startswith("CapEff:"))
    interfaces=sorted(p.name for p in pathlib.Path("/sys/class/net").iterdir())
    R["isolation_observed"]={"uid":os.getuid(),"effective_capabilities":caps,"network_interfaces":interfaces}
    need(os.getuid()!=0 and int(caps,16)==0 and interfaces==["lo"],"Isolation precondition failed")
    clear()
    if mode=="source":
        raw=generate();(out/"source.obj").write_bytes(raw)
        a=create("QA_original",*parse(raw));R["topology"]=topo(snap(a));need(valid(R["topology"]),"Invalid source")
        R.update(status="PASS_SOURCE",source_sha256=sha(raw))
    elif mode in ("baseline","qremeshify"):
        raw=pathlib.Path("/input/source.obj").read_bytes();need(sha(raw)==C["source_sha256"],"Wrong source bytes")
        o=create("QA_locked_proxy",*parse(raw));activate(o);before=set(bpy.data.objects)
        start=time.perf_counter()
        if mode=="baseline":
            finish(bpy.ops.object.quadriflow_remesh(mode="FACES",**C["quadriFlow"]),"QuadriFlow")
            candidate=o
        else:
            sys.path.insert(0,"/addon")
            import QRemeshify
            QRemeshify.register()
            props=bpy.context.scene.quadwild_props;qr=bpy.context.scene.quadpatches_props
            for key,value in C["qremeshify"].items():
                setattr(qr if key in ("scaleFact","timeLimit") else props,key,value)
            R["parameters"]={key:getattr(qr if key in ("scaleFact","timeLimit") else props,key) for key in C["qremeshify"]}
            save()
            finish(bpy.ops.qremeshify.remesh(),"QRemeshify")
            new=[x for x in bpy.data.objects if x not in before and x.type=="MESH"]
            need(len(new)==1,"Expected actual newly created mesh, got "+str(len(new)))
            candidate=new[0]
        elapsed=time.perf_counter()-start
        data=objbytes(snap(candidate));need(len(data)<=4_000_000,"Output too large")
        parse(data)
        (out/"candidate.obj").write_bytes(data)
        R.update(status="CANDIDATE_CREATED",seconds=elapsed,output_sha256=sha(data),source_sha256=sha(raw))
    elif mode=="verify":
        a=load_obj(pathlib.Path("/input/source.obj"),"A")
        need(sha(pathlib.Path("/input/source.obj").read_bytes())==C["source_sha256"],"Wrong verification source")
        A=snap(a);v,f,t=A
        hole=create("negative_hole",v,f[:50]+f[51:])
        flat=create("negative_flat",[(x,y,z*.55) for x,y,z in v],f)
        h=compare(A,snap(hole),C["surface_p95_limit"],C["surface_max_limit"])
        g=compare(A,snap(flat),C["surface_p95_limit"],C["surface_max_limit"])
        R["negative_controls"]={"hole":h,"flat":g}
        need("candidate_topology" in h["failures"] and "surface_p95" in g["failures"],"Negative controls failed")
        if C.get("fixture")=="shell":
            R["aperture_source"]=aperture(A)
            R["aperture_plug_control"]=plugged_control(A)
            need(R["aperture_source"]["pass"] and not R["aperture_plug_control"]["clear_pass"],"Aperture controls failed")
        R["source_glb"]=roundtrip(a,"A")
        if C.get("fixture")=="shell":need(R["source_glb"]["aperture"]["pass"],"Source GLB aperture failed")
        need(not R["source_glb"]["comparison"]["failures"],"Source GLB failed")
        R["results"]={}
        for label in ("baseline","qremeshify"):
            path=pathlib.Path("/input")/(label+".obj")
            if not path.is_file():
                R["results"][label]={"status":"MISSING_OUTPUT"};continue
            try:
                o=load_obj(path,label);B=snap(o)
                report=compare(A,B,C["surface_p95_limit"],C["surface_max_limit"])
                red=report["candidate"]["triangles"]<report["source"]["triangles"] and report["candidate"]["quads"]>0
                rt=roundtrip(o,label)
                ap=aperture(B)
                ok=not report["failures"] and red and not rt["comparison"]["failures"] and (ap is None or (ap["pass"] and rt["aperture"]["pass"]))
                R["results"][label]={"status":"PASS_LIMITED_STATIC_AB" if ok else "FAIL_LIMITED_STATIC_AB","input_sha256":sha(path.read_bytes()),"geometry":report,"reduction_check":red,"glb":rt,"aperture":ap}
            except Exception as e:R["results"][label]={"status":"ERROR","reason":repr(e)}
        R["status"]="PASS_LIMITED_AB" if all(x["status"]=="PASS_LIMITED_STATIC_AB" for x in R["results"].values()) else "FAIL_LIMITED_AB"
        R["limitations"]="Static synthetic shape only. Surface sampling not exact Hausdorff; no collision/rig/animation/game test; unequal densities not proof of superiority. Linux package experimental."
        save();need(R["status"]=="PASS_LIMITED_AB","Independent A/B failed")
    else:raise ValueError("Unknown stage")
    save();print("SC3D_STAGE",mode,R["status"],flush=True)
except Exception as e:
    if R["status"]!="FAIL_LIMITED_AB":R["status"]="ERROR"
    R["error"]=repr(e);save();raise
