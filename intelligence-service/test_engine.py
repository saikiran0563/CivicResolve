import unittest
from engine import analyze, distance_m, similarity, category

class EngineTests(unittest.TestCase):
    def test_distance(self):
        self.assertAlmostEqual(distance_m(17.4,78.4,17.4,78.4),0)
        self.assertGreater(distance_m(17.4,78.4,18.4,78.4),100000)
    def test_category(self):
        self.assertEqual(category("broken water pipe leak"),"water")
        self.assertEqual(category("unknown issue"),"other")
    def test_similarity(self):
        self.assertEqual(similarity("water leak","water leak"),1)
        self.assertEqual(similarity("road","water"),0)
    def test_duplicate_and_priority(self):
        row={"id":"a","title":"Water pipe burst","description":"Water leaking near gate","latitude":17.4,"longitude":78.4,"category":"water"}
        result=analyze(row["title"],row["description"],17.4,78.4,[row,{**row,"id":"b","latitude":18.4}])
        self.assertEqual(result["duplicate_ids"],["a"])
        self.assertEqual(result["priority"],5)

if __name__=="__main__":
    unittest.main()
