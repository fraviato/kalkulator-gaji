import { enrichProvinces } from './calculations';
import rawProvinces from '../data/provinces.json';

export function runVerification() {
  const provinces = enrichProvinces(rawProvinces.provinces);

  const checks = [
    {
      id: 'DKI',
      name: 'DKI Jakarta',
      expect: { kondisi_hidup: 'bagus' },
    },
    {
      id: 'JATENG',
      name: 'Jawa Tengah',
      expect: { kondisi_hidup: 'paspasan', peluang_kerja: 'paspasan' },
    },
    {
      id: 'KALTIM',
      name: 'Kalimantan Timur',
      expect: { kondisi_hidup: 'lumayan', peluang_kerja: 'lumayan' },
    },
    {
      id: 'NTB',
      name: 'Nusa Tenggara Barat',
      expect: { kondisi_hidup: 'paspasan' },
    },
    {
      id: 'PAPUPEG',
      name: 'Papua Pegunungan',
      expect: { kondisi_hidup: 'berat' },
    },
  ];

  const results = checks.map(check => {
    const province = provinces.find(p => p.geo_id === check.id);
    if (!province) return { ...check, status: 'FAIL', reason: 'Province not found' };

    const failures = [];
    for (const [indicator, expectedTier] of Object.entries(check.expect)) {
      const actualTier = province.indicators[indicator]?.tier;
      if (actualTier !== expectedTier) {
        failures.push(`${indicator}: expected '${expectedTier}', got '${actualTier}'`);
      }
    }

    return {
      ...check,
      status: failures.length === 0 ? 'PASS' : 'FAIL',
      failures,
      actual: {
        peluang_kerja: {
          raw: province.indicators.peluang_kerja?.raw?.toFixed(2),
          tier: province.indicators.peluang_kerja?.tier,
        },
        kondisi_hidup: {
          raw: province.indicators.kondisi_hidup?.raw?.toFixed(2),
          tier: province.indicators.kondisi_hidup?.tier,
        },
      },
    };
  });

  // Log results
  console.log('\n=== VERIFICATION RESULTS ===\n');
  results.forEach(r => {
    console.log(`${r.status} — ${r.name}`);
    console.log(`  Peluang Kerja: raw=${r.actual.peluang_kerja.raw}, tier=${r.actual.peluang_kerja.tier}`);
    console.log(`  Kondisi Hidup: raw=${r.actual.kondisi_hidup.raw}, tier=${r.actual.kondisi_hidup.tier}`);
    if (r.failures?.length) {
      r.failures.forEach(f => console.log(`  ⚠️  ${f}`));
    }
    console.log('');
  });

  // Also log all 38 scores for manual review
  console.log('=== ALL 38 PROVINCE SCORES ===\n');
  provinces
    .sort((a, b) => (b.indicators.kondisi_hidup?.raw || 0) - (a.indicators.kondisi_hidup?.raw || 0))
    .forEach(p => {
      console.log(
        `${p.geo_id.padEnd(10)} | ` +
        `PK: ${(p.indicators.peluang_kerja?.raw?.toFixed(1) || 'null').padStart(5)} (${(p.indicators.peluang_kerja?.tier || 'null').padEnd(8)}) | ` +
        `KH: ${(p.indicators.kondisi_hidup?.raw?.toFixed(1) || 'null').padStart(5)} (${p.indicators.kondisi_hidup?.tier || 'null'})`
      );
    });

  const passed = results.filter(r => r.status === 'PASS').length;
  console.log(`\n${passed}/${results.length} verification checks passed.`);
  if (passed < results.length) {
    console.log('Fix failures before proceeding to QA.');
  } else {
    console.log('All checks passed. Proceed to 40-TEST-PLAN.md.');
  }

  return { passed, total: results.length, results };
}
