import unittest
from build import collect
from sync_regions import directory, verify


class NationalSources(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.data=collect()

    def test_official_directory(self):
        names=directory()
        verify(names)
        rows=self.data["wilayah"]
        self.assertEqual({r["code"]:r["name"] for r in rows["regions"]+rows["provinces"]},names)
        self.assertEqual(names["31"],"DKI Jakarta")
        self.assertEqual(names["53.02"],"Kabupaten Timor Tengah Selatan")
        self.assertEqual(names["95.02"],"Kabupaten Pegunungan Bintang")

    def test_primary_wage_and_scope_separate(self):
        info=self.data["umk"]["info"]
        sample=[v for c,v in info.items() if c[:2] in {"12","15","81"} and v["basis"]=="UMP"]
        self.assertEqual(len(sample),27)
        self.assertTrue(all(v["url"]==self.data["stats"]["sources"]["ump"] and v["scopeUrl"] for v in sample))
        self.assertEqual(sum(bool(v.get("needsReview")) for v in info.values()),46)
        self.assertEqual(info["81.71"]["amount"],3381225)
        self.assertEqual(info["76.05"]["amount"],3315934.82)

    def test_coverage(self):
        codes={r["code"] for r in self.data["wilayah"]["regions"]}
        self.assertEqual(len(codes),514)
        self.assertEqual(codes,self.data["lokal"]["rows"].keys())
        self.assertEqual(codes,self.data["umk"]["info"].keys())
        self.assertEqual(self.data["lokal"]["period"],"2025-03")
