"""GymBruh 9.4 reduced OpenSim model. Run with Python + opensim==4.6.
python opensim10.py [GymBruh.mot]
Rebuilds the model and geometric lookup. Optional MOT replay writes measured path lengths in metres.
These are independent ideal hinges, not subject-specific muscles or joint loads.
"""
import opensim as o
import csv, json, math, sys
o.Logger.setLevelString('error')
m=o.Model()
m.setName('GymBruh_four_hinge_study')
v=o.Vec3
names=['elbow_flexion_r','elbow_flexion_l','knee_flexion_r','knee_flexion_l']
def make(i,name):
    arm=i<2
    length=.265 if arm else .393
    base=v(0,1.25 if arm else .49,-.23 if i%2==0 else .23)
    body=o.Body(name+'_segment',1,v(0,-length/2,0),o.Inertia(.01,.01,.01))
    j=o.PinJoint(name+'_pin',m.getGround(),base,v(0),body,v(0),v(0))
    c=j.updCoordinate()
    c.setName(name)
    c.setRangeMin(0)
    c.setRangeMax(math.pi)
    sign=1 if arm else -1
    m.addBody(body)
    m.addJoint(j)
    marker=o.Marker(name+'_end',body,v(0,-length,0))
    m.addMarker(marker)
    for k in range(9):
        g=o.Sphere(.019)
        g.setColor(v(.2,.72,.72))
        frame=o.PhysicalOffsetFrame(name+'_link'+str(k),body,o.Transform(v(0,-k*length/8,0)))
        frame.attachGeometry(g)
        body.addComponent(frame)
    path=o.PathSpring(name+'_path',.2,1,0)
    path.updGeometryPath().appendNewPathPoint('origin',m.getGround(),v(0,base.get(1)+(.21 if arm else .28),base.get(2)))
    path.updGeometryPath().appendNewPathPoint('insertion',body,v(0,-(.04 if arm else .048),0))
    m.addForce(path)
for i,n in enumerate(names):make(i,n)
m.finalizeConnections()
s=m.initSystem()
m.printToXML('GymBruh.osim')
m=o.Model('GymBruh.osim')
s=m.initSystem()
def paths(values):
    for n,a in zip(names,values):
        if not 0<=a<=180:raise ValueError(n)
        m.getCoordinateSet().get(n).setValue(s,math.radians(a),False)
    m.realizePosition(s)
    return [o.PathSpring.safeDownCast(m.getForceSet().get(i)).getGeometryPath().getLength(s) for i in range(4)]
table=[]
for deg in range(181):
    a,b,c,d=paths([deg]*4)
    assert abs(a-b)<1e-7 and abs(c-d)<1e-7
    table.append([round(1000*a,4),round(1000*c,4)])
with open('paths94.json','w') as out:json.dump(table,out,separators=(',',':'))
if len(sys.argv)>1:
    data=o.TimeSeriesTable(sys.argv[1])
    with open('path_lengths.csv','w',newline='') as out:
        writer=csv.writer(out)
        writer.writerow(['time']+names)
        for j,t in enumerate(data.getIndependentColumn()):
            writer.writerow([t]+paths([data.getDependentColumn(n)[j] for n in names]))
print(o.GetVersion(),table[0],table[90],table[-1])
