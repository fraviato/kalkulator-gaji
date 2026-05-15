import React from 'react';
import { useProvinceData } from '../../../context/ProvinceContext';
import { PROVINCE_CARD, INDICATORS, VERDICT, FIT_SUMMARY } from '../../../constants/copy';
import { formatRupiah, formatNumber, formatPct } from '../../../utils/calculations';
import MetricRow from '../../shared/MetricRow';
import IndicatorBadge from '../../shared/IndicatorBadge';
import IndicatorCaveat from '../../shared/IndicatorCaveat';

const ProvinceHeader = ({ name, region }) => (
  <div className="mb-6">
    <h2 className="text-xl font-bold text-neutral-900">{name}</h2>
    <p className="text-sm text-neutral-500">{PROVINCE_CARD.regionLabels[region] || region}</p>
  </div>
);

const getIpmCategory = (ipm) => {
  if (ipm === null || ipm === undefined) return null;
  if (ipm >= 80) return PROVINCE_CARD.ipmCategories.sangatTinggi;
  if (ipm >= 70) return PROVINCE_CARD.ipmCategories.tinggi;
  if (ipm >= 60) return PROVINCE_CARD.ipmCategories.sedang;
  return PROVINCE_CARD.ipmCategories.rendah;
};

const ProvinceTab = ({ provinceId }) => {
  const { getProvince, getSourceCitation, isLoading } = useProvinceData();
  const province = getProvince(provinceId);

  if (isLoading) {
    return <div className="text-center py-16 text-neutral-400">{PROVINCE_CARD.emptyState}</div>;
  }

  if (!province) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center gap-2">
        <p className="text-sm text-neutral-400">{PROVINCE_CARD.emptyState}</p>
      </div>
    );
  }

  const { metrics, indicators, derived } = province;
  const peluangKerjaTier = indicators?.peluang_kerja?.tier;
  const kondisiHidupTier = indicators?.kondisi_hidup?.tier;

  const getIpmBadgeColor = (ipm) => {
    if (ipm >= 80) return 'bg-green-100 text-green-700';
    if (ipm >= 70) return 'bg-blue-100 text-blue-700';
    if (ipm >= 60) return 'bg-yellow-100 text-yellow-700';
    return 'bg-red-100 text-red-700';
  };

  const metricConfigs = [
    { key: 'ump', label: PROVINCE_CARD.metricLabels.ump, format: formatRupiah },
    { key: 'khl', label: PROVINCE_CARD.metricLabels.khl, format: formatRupiah },
    { key: 'rata_rata_upah', label: PROVINCE_CARD.metricLabels.rataRataUpah, format: formatRupiah },
    { key: 'ipm', label: PROVINCE_CARD.metricLabels.ipm, format: (v) => (
      <span className="flex items-center gap-2">
        <span className="font-mono">{formatNumber(v)}</span>
        <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium ${getIpmBadgeColor(v)}`}>
          {getIpmCategory(v)}
        </span>
      </span>
    )},
    { key: 'tpt', label: PROVINCE_CARD.metricLabels.tpt, format: formatPct },
    { key: 'tingkat_kemiskinan', label: PROVINCE_CARD.metricLabels.tingkatKemiskinan, format: formatPct },
  ];

  return (
    <div className="flex flex-col gap-4">
      <ProvinceHeader name={province.name} region={province.region} />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left column */}
        <div className="flex flex-col gap-4">
          <div className="bg-white rounded-xl border border-neutral-200 p-6 shadow-sm">
            <h3 className="text-sm font-semibold text-neutral-800 mb-4">Data Ekonomi</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-0 border-t border-neutral-100">
              {metricConfigs.map(config => {
                const metric = metrics[config.key];
                const value = metric?.value;
                const formattedValue = value !== null && value !== undefined ? config.format(value) : null;

                return (
                  <MetricRow
                    key={config.key}
                    label={config.label}
                    value={formattedValue}
                    sourceCitation={getSourceCitation(metric?.source_key)}
                  />
                );
              })}
            </div>
          </div>
        </div>

        {/* Right column */}
        <div className="flex flex-col gap-4">
          <div className="bg-white rounded-xl border border-neutral-200 p-6 shadow-sm">
            <div className="flex gap-4">
              <IndicatorBadge
                label={INDICATORS.peluangKerja.label}
                tier={peluangKerjaTier}
              />
              <IndicatorBadge
                label={INDICATORS.kondisiHidup.label}
                tier={kondisiHidupTier}
              />
            </div>
            <IndicatorCaveat />
          </div>

          {peluangKerjaTier && kondisiHidupTier && (
            <>
              <div className="bg-white rounded-xl border border-neutral-200 p-6 shadow-sm">
                <h3 className="text-sm font-semibold text-neutral-800 mb-2">Gambaran Umum</h3>
                <p className="text-sm text-neutral-700">{VERDICT.peluangKerja[peluangKerjaTier]}</p>
                <p className="text-sm text-neutral-700 mt-2">{VERDICT.kondisiHidup[kondisiHidupTier]}</p>
              </div>

              <div className="bg-white rounded-xl border border-neutral-200 p-6 shadow-sm">
                <h3 className="text-sm font-semibold text-neutral-800 mb-2">Cocok buat kamu?</h3>
                {FIT_SUMMARY[peluangKerjaTier]?.[kondisiHidupTier]?.map((line, i) => (
                  <p key={i} className="text-sm text-neutral-700">{line}</p>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProvinceTab;
