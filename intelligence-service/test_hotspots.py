import unittest
from hotspots import clusters

def p(i,lat,lon=78.4,priority=2):
    return {"id":str(i),"latitude":lat,"longitude":lon,"priority":priority,"category":"water"}

class HotspotTests(unittest.TestCase):
    def test_empty_and_small(self):
        self.assertEqual(clusters([]),[])
        self.assertEqual(clusters([p(1,17.4),p(2,17.4001)]),[])
    def test_clusters_and_priority(self):
        result=clusters([p(1,17.4,priority=5),p(2,17.4005),p(3,17.401),p(4,18.4)])
        self.assertEqual(len(result),1)
        self.assertEqual(result[0]["count"],3)
        self.assertEqual(result[0]["high_priority"],1)
        self.assertEqual(result[0]["issue_ids"],["1","2","3"])
    def test_transitive_and_antimeridian(self):
        result=clusters([p(1,0,179.999),p(2,0,-180),p(3,0,-179.999)])
        self.assertEqual(len(result),1)
        self.assertAlmostEqual(abs(result[0]["longitude"]),180,places=3)
