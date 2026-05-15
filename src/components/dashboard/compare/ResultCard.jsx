import React from 'react';
import { computeSalaryResult, formatRupiah } from '../../../utils/calculations';
import IndicatorBadge from '../../shared/IndicatorBadge';
import SalaryComparisonBars from './SalaryComparisonBars';

const MULTIPLIERS = [1.0, 1.4, 1.75, 2.1, 2.5, 2.5];

function getStatus(gaji, cashflow, pengeluaran) {
  if (cashflow > 0 && gaji > pengeluaran * 1.2) return 'Surplus';
  if (cashflow > 0) return 'Cukup';
  if (cashflow > pengeluaran * -0.20) return 'Pas-pasan';
  return 'Defisit';
}

function StatusBadge({ status, gaji, pengeluaran }) {
  const diff = Math.abs(gaji - pengeluaran);
  const configs = {
    Surplus:   {
      bg: 'bg-tier-bagus_bg',
      text: 'text-tier-bagus',
      icon: '\u2705',
      desc: `Gajimu surplus ${formatRupiah(diff)} per bulan setelah kebutuhan dasar.`
    },
    Cukup:     {
      bg: 'bg-blue-50',
      text: 'text-blue-600',
      icon: '\u2714\uFE0F',
      desc: `Gajimu cukup untuk kebutuhan dasar di provinsi ini.`
    },
    'Pas-pasan': {
      bg: 'bg-tier-paspasan_bg',
      text: 'text-tier-paspasan',
      icon: '\u26A0\uFE0F',
      desc: `Gajimu hampir cukup, kurang ${formatRupiah(diff)} per bulan dari kebutuhan dasar.`
    },
    Defisit:   {
      bg: 'bg-tier-berat_bg',
      text: 'text-tier-berat',
      icon: '\u26A0\uFE0F',
      desc: `Dengan gaji ini, kamu kekurangan ${formatRupiah(diff)} per bulan untuk kebutuhan dasar di sini.`
    },
  };
  const { bg, text, icon, desc } = configs[status];
  return (
    <div className={`${bg} rounded-xl p-4`}>
      <div className="flex items-center gap-2 mb-1">
        <span>{icon}</span>
        <span className={`text-lg font-bold ${text}`}>{status}</span>
      </div>
      <p className={`text-sm ${text} opacity-80`}>{desc}</p>
    </div>
  );
}

const ResultCard = ({ province, gaji, tanggungan }) => {
  if (!province) return null;

  const khl = province.metrics.khl?.value;
  const ump = province.metrics.ump?.value;
  const pengeluaran = khl ? khl * MULTIPLIERS[Math.min(tanggungan, 5)] : 0;
  const cashflow = gaji - pengeluaran;
  const khlRatio = ump && khl ? ump / khl : null;
  const status = getStatus(gaji, cashflow, pengeluaran);

  return (
    <div className="bg-white rounded-2xl border border-neutral-200 shadow-sm overflow-hidden">
      {/* Province header */}
      <div className="px-5 pt-3 pb-2 border-b border-neutral-100">
        <p className="text-xs text-neutral-500 uppercase tracking-wide">Provinsi</p>
        <h3 className="text-xl font-bold text-neutral-900">{province.name}</h3>
      </div>

      <div className="p-4 flex flex-col gap-3">
        {/* Salary comparison bars */}
        <SalaryComparisonBars gaji={gaji} ump={ump} khl={khl} tanggungan={tanggungan} />

        {/* Status badge */}
        <StatusBadge status={status} gaji={gaji} pengeluaran={pengeluaran} />

        {/* Cashflow breakdown */}
        <div className="bg-neutral-50 rounded-xl p-3 grid grid-cols-3 gap-2 text-center">
          <div>
            <p className="text-xs text-neutral-500 mb-1">Pemasukan</p>
            <p className="text-sm font-bold text-neutral-800 font-mono">
              {formatRupiah(gaji)}
            </p>
          </div>
          <div>
            <p className="text-xs text-neutral-500 mb-1">
              Kebutuhan{tanggungan > 0 ? ` (${tanggungan + 1} orang)` : ''}
            </p>
            <p className="text-sm font-bold text-neutral-800 font-mono">
              {formatRupiah(pengeluaran)}
            </p>
          </div>
          <div>
            <p className="text-xs text-neutral-500 mb-1">Sisa/bulan</p>
            <p className={`text-sm font-bold font-mono ${cashflow >= 0 ? 'text-tier-bagus' : 'text-tier-berat'}`}>
              {cashflow >= 0 ? '+' : '-'}{formatRupiah(Math.abs(cashflow))}
            </p>
          </div>
        </div>

        {/* KHL ratio */}
        {khlRatio != null && (
          <div className="flex justify-between items-center text-sm py-1.5 border-t border-neutral-100">
            <span className="text-neutral-600">UMP menutup KHL</span>
            <span className={`font-semibold ${khlRatio >= 1 ? 'text-tier-bagus' : 'text-tier-berat'}`}>
              {(khlRatio * 100).toFixed(1)}%
            </span>
          </div>
        )}

        {/* Indicators */}
        <div className="flex gap-2 flex-wrap">
          <IndicatorBadge label="Peluang Kerja" tier={province.indicators?.peluang_kerja?.tier} />
          <IndicatorBadge label="Kondisi Hidup" tier={province.indicators?.kondisi_hidup?.tier} />
        </div>
      </div>
    </div>
  );
};

export default ResultCard;
