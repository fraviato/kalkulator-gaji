// Number formatting utilities
export const formatRupiah = (value) => {
  if (value === null || value === undefined) return '-';
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(value);
};

export const formatNumber = (value) => {
  if (value === null || value === undefined) return '-';
  return new Intl.NumberFormat('id-ID').format(value);
};

export const formatPct = (value) => {
  if (value === null || value === undefined) return '-';
  return new Intl.NumberFormat('id-ID', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value) + '%';
};

export const formatRupiahShort = (value) => {
  if (value === null || value === undefined) return '-';
  if (value >= 1_000_000) return `Rp ${(value / 1_000_000).toFixed(1)}jt`;
  if (value >= 1_000) return `Rp ${(value / 1_000).toFixed(0)}rb`;
  return `Rp ${value}`;
};

// ───────────────────────────────────────────────
// Derived Fields
// ───────────────────────────────────────────────

function computeDerivedFields(province) {
  const ump = province.metrics.ump?.value;
  const khl = province.metrics.khl?.value;
  const rataRataUpah = province.metrics.rata_rata_upah?.value;

  let khl_coverage_ratio = null;
  let upah_gap = null;
  let upah_gap_pct = null;

  if (ump !== null && khl !== null && khl !== 0) {
    khl_coverage_ratio = ump / khl;
  }

  if (rataRataUpah !== null && ump !== null && ump !== 0) {
    upah_gap = rataRataUpah - ump;
    upah_gap_pct = (upah_gap / ump) * 100;
  }

  return {
    ...province,
    derived: {
      khl_coverage_ratio,
      upah_gap,
      upah_gap_pct,
    },
  };
}

// ───────────────────────────────────────────────
// Normalization
// ───────────────────────────────────────────────

function computeNormalizationRanges(provinces) {
  const metrics = ['upah_gap_pct', 'tpt', 'ipm', 'tingkat_kemiskinan', 'khl_coverage_ratio'];
  const ranges = {};

  metrics.forEach(metric => {
    const values = provinces
      .map(p => {
        if (metric === 'upah_gap_pct') return p.derived?.upah_gap_pct;
        if (metric === 'khl_coverage_ratio') return p.derived?.khl_coverage_ratio;
        return p.metrics[metric]?.value;
      })
      .filter(v => v !== null && v !== undefined);

    if (values.length === 0) {
      ranges[metric] = { min: null, max: null };
    } else {
      ranges[metric] = {
        min: Math.min(...values),
        max: Math.max(...values),
      };
    }
  });

  return ranges;
}

function normalize(value, min, max, inverted = false) {
  if (value === null || value === undefined) return null;
  if (min === null || max === null) return null;
  if (max === min) return 50;

  let score = ((value - min) / (max - min)) * 100;
  score = Math.max(0, Math.min(100, score));

  if (inverted) {
    score = 100 - score;
  }

  return score;
}

// ───────────────────────────────────────────────
// Indicators
// ───────────────────────────────────────────────

function computePeluangKerja(province, ranges) {
  const upahGapPct = province.derived?.upah_gap_pct;
  const tpt = province.metrics.tpt?.value;

  const normUpahGap = normalize(upahGapPct, ranges.upah_gap_pct.min, ranges.upah_gap_pct.max, false);
  const normTpt = normalize(tpt, ranges.tpt.min, ranges.tpt.max, true);

  const hasUpahGap = normUpahGap !== null;
  const hasTpt = normTpt !== null;

  if (!hasUpahGap && !hasTpt) return null;
  if (hasUpahGap && !hasTpt) return normUpahGap;
  if (!hasUpahGap && hasTpt) return normTpt;

  return (normUpahGap * 0.55) + (normTpt * 0.45);
}

function computeKondisiHidup(province, ranges) {
  const ipm = province.metrics.ipm?.value;
  const kemiskinan = province.metrics.tingkat_kemiskinan?.value;
  const khlCoverage = province.derived?.khl_coverage_ratio;

  const normIpm = normalize(ipm, ranges.ipm.min, ranges.ipm.max, false);
  const normKemiskinan = normalize(kemiskinan, ranges.tingkat_kemiskinan.min, ranges.tingkat_kemiskinan.max, true);
  const normKhl = normalize(khlCoverage, ranges.khl_coverage_ratio.min, ranges.khl_coverage_ratio.max, false);

  const hasIpm = normIpm !== null;
  const hasKemiskinan = normKemiskinan !== null;
  const hasKhl = normKhl !== null;

  const availableWeights = [];
  if (hasIpm) availableWeights.push({ norm: normIpm, weight: 0.40 });
  if (hasKemiskinan) availableWeights.push({ norm: normKemiskinan, weight: 0.35 });
  if (hasKhl) availableWeights.push({ norm: normKhl, weight: 0.25 });

  if (availableWeights.length === 0) return null;

  const totalWeight = availableWeights.reduce((sum, item) => sum + item.weight, 0);
  const score = availableWeights.reduce((sum, item) => {
    return sum + (item.norm * (item.weight / totalWeight));
  }, 0);

  return score;
}

export function getTier(rawScore) {
  if (rawScore === null || rawScore === undefined) return null;
  if (rawScore >= 75) return 'bagus';
  if (rawScore >= 50) return 'lumayan';
  if (rawScore >= 25) return 'paspasan';
  return 'berat';
}

// ───────────────────────────────────────────────
// Salary Check
// ───────────────────────────────────────────────

const DEPENDENTS_MULTIPLIER = {
  0: 1.0,
  1: 1.4,
  2: 1.75,
  3: 2.1,
  4: 2.5,
};

export function computeSalaryResult(gaji, tanggungan, province) {
  const khl = province.metrics.khl?.value;
  const rataRataUpah = province.metrics.rata_rata_upah?.value;
  const ump = province.metrics.ump?.value;

  if (khl === null || khl === undefined) {
    return {
      pengeluaran: null,
      cashflow: null,
      status: null,
      khlNull: true,
      rataRataUpah,
      ump,
    };
  }

  const multiplier = DEPENDENTS_MULTIPLIER[tanggungan] ?? DEPENDENTS_MULTIPLIER[4];
  const pengeluaran = khl * multiplier;
  const cashflow = gaji - pengeluaran;

  let status = null;

  if (cashflow > 0 && rataRataUpah !== null && gaji > rataRataUpah) {
    status = 'surplus';
  } else if (cashflow > 0) {
    status = 'cukup';
  } else if (cashflow <= 0 && cashflow > (pengeluaran * -0.20)) {
    status = 'paspasan';
  } else {
    status = 'defisit';
  }

  return {
    pengeluaran,
    cashflow,
    status,
    khlNull: false,
    rataRataUpah,
    ump,
  };
}

// ───────────────────────────────────────────────
// Gap Index Tier
// ───────────────────────────────────────────────

export function computeGapIndexTier(upah_gap_pct) {
  if (upah_gap_pct === null || upah_gap_pct === undefined) return 'anomaly';
  if (upah_gap_pct < 0) return 'anomaly';
  if (upah_gap_pct > 50) return 'kompetitif';
  if (upah_gap_pct >= 20) return 'moderat';
  return 'minimum';
}

// ───────────────────────────────────────────────
// Main Entry Point
// ───────────────────────────────────────────────

export function enrichProvinces(rawProvinces) {
  // Step 1: Compute derived fields
  const withDerived = rawProvinces.map(computeDerivedFields);

  // Step 2: Compute normalization ranges
  const ranges = computeNormalizationRanges(withDerived);

  // Step 3: Compute indicators for each province
  const withIndicators = withDerived.map(p => {
    const peluangKerjaRaw = computePeluangKerja(p, ranges);
    const kondisiHidupRaw = computeKondisiHidup(p, ranges);

    return {
      ...p,
      indicators: {
        peluang_kerja: {
          raw: peluangKerjaRaw,
          tier: getTier(peluangKerjaRaw),
        },
        kondisi_hidup: {
          raw: kondisiHidupRaw,
          tier: getTier(kondisiHidupRaw),
        },
      },
    };
  });

  return withIndicators;
}
