"""Geographic concentration of open reports, not unique incident counts."""
from collections import Counter
from math import atan2, degrees, radians, sin, cos, hypot
from engine import distance_m

def clusters(points, radius=150, minimum=3):
    # Connected components: transitive proximity can create a wider cluster.
    parent=list(range(len(points)))
    def root(i):
        while parent[i]!=i:
            parent[i]=parent[parent[i]]
            i=parent[i]
        return i
    for i,a in enumerate(points):
        for j in range(i):
            b=points[j]
            if distance_m(a["latitude"],a["longitude"],b["latitude"],b["longitude"])<=radius:
                parent[root(i)]=root(j)
    groups={}
    for i,p in enumerate(points):
        groups.setdefault(root(i),[]).append(p)
    out=[]
    for members in groups.values():
        if len(members)<minimum:
            continue
        x=y=z=0.0
        for p in members:
            lat,lon=radians(p["latitude"]),radians(p["longitude"])
            x+=cos(lat)*cos(lon); y+=cos(lat)*sin(lon); z+=sin(lat)
        if hypot(hypot(x,y),z)<1e-9:
            lat,lon=members[0]["latitude"],members[0]["longitude"]
        else:
            lat,lon=degrees(atan2(z,hypot(x,y))),degrees(atan2(y,x))
        counts=Counter(p["category"] for p in members)
        out.append({"latitude":lat,"longitude":lon,"count":len(members),
                    "high_priority":sum(p["priority"]>=4 for p in members),
                    "categories":dict(sorted(counts.items())),
                    "radius_m":round(max(distance_m(lat,lon,p["latitude"],p["longitude"]) for p in members)),
                    "issue_ids":sorted(p["id"] for p in members)})
    return sorted(out,key=lambda p:(-p["count"],-p["high_priority"],p["issue_ids"]))
