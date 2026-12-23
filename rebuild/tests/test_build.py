import unittest
from build import index, read_csv, validate_spend, money


class RejectInvalidData(unittest.TestCase):
    def setUp(self):
        self.row = read_csv("pengeluaran-2025",241)["32.75"]

    def test_duplicate(self):
        with self.assertRaisesRegex(ValueError,"Duplikat"):
            index([self.row,self.row],2)

    def test_period(self):
        with self.assertRaisesRegex(ValueError,"Periode"):
            validate_spend(dict(self.row, period="2024-03"))

    def test_bps_table_year(self):
        table = "https://aceh.bps.go.id/id/statistics-table/3/abc/susenas.html?year="
        validate_spend(dict(self.row, url=table+"2025"))
        for year in ("2024", "2026", "2025&year=2024"):
            with self.assertRaisesRegex(ValueError, "Sumber"):
                validate_spend(dict(self.row, url=table+year))

    def test_rounding(self):
        for delta in (-2,2):
            with self.assertRaisesRegex(ValueError,"Selisih"):
                validate_spend(dict(self.row, total=str(int(self.row["food"])+int(self.row["non_food"])+delta)))

    def test_positive(self):
        for bad in (None, 0, -1, 1.2, 2**53):
            with self.assertRaises(ValueError):
                money(bad)
