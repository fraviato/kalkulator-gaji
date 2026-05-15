import React, { useState } from 'react';
import { useProvinceData } from '../../../context/ProvinceContext';
import { computeSalaryResult, formatRupiah } from '../../../utils/calculations';
import { FORM, SALARY_RESULT, ERRORS } from '../../../constants/copy';
import TanggunganSelector from './TanggunganSelector';

const SalaryForm = ({ onSubmit, selectedProvinceId }) => {
  const { provinces } = useProvinceData();
  const [displayValue, setDisplayValue] = useState('');
  const [rawValue, setRawValue] = useState(null);
  const [tanggungan, setTanggungan] = useState('0');
  const [provinsiId, setProvinsiId] = useState(selectedProvinceId || '');
  const [errors, setErrors] = useState({});

  const handleGajiChange = (e) => {
    const raw = e.target.value.replace(/\D/g, '');
    const num = parseInt(raw, 10);
    setRawValue(num || null);
    setDisplayValue(raw ? `Rp ${new Intl.NumberFormat('id-ID').format(num)}` : '');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const newErrors = {};

    if (!rawValue || isNaN(rawValue)) {
      newErrors.gaji = ERRORS.gajiRequired;
    } else if (rawValue < 100000) {
      newErrors.gaji = ERRORS.gajiTooLow;
    }

    if (!provinsiId) {
      newErrors.provinsi = ERRORS.provinsiRequired;
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setErrors({});
    onSubmit({ gaji: rawValue, tanggungan: parseInt(tanggungan) || 0, provinsiId });
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <div>
        <label className="text-sm font-medium text-neutral-700 mb-1 block">{FORM.gajiLabel}</label>
        <input
          type="text"
          inputMode="numeric"
          value={displayValue}
          onChange={handleGajiChange}
          placeholder="Rp 0"
          className="w-full px-4 py-3 rounded-lg border border-neutral-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-primary"
        />
        {errors.gaji && <span className="text-xs text-tier-berat mt-1">{errors.gaji}</span>}
      </div>

      <div>
        <label className="text-sm font-medium text-neutral-700 mb-1 block">{FORM.tanggunganLabel}</label>
        <TanggunganSelector
          value={parseInt(tanggungan) || 0}
          onChange={(val) => setTanggungan(String(val))}
        />
      </div>

      <div>
        <label className="text-sm font-medium text-neutral-700 mb-1 block">{FORM.provinsiLabel}</label>
        <select
          value={provinsiId}
          onChange={(e) => setProvinsiId(e.target.value)}
          className="w-full px-4 py-3 rounded-lg border border-neutral-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-primary"
        >
          <option value="">{FORM.provinsiDefault}</option>
          {provinces.map(p => (
            <option key={p.geo_id} value={p.geo_id}>{p.name}</option>
          ))}
        </select>
        {errors.provinsi && <span className="text-xs text-tier-berat mt-1">{errors.provinsi}</span>}
      </div>

      <button
        type="submit"
        className="w-full bg-brand-primary text-white px-4 py-3 rounded-lg text-sm font-semibold hover:bg-brand-secondary transition-colors"
      >
        {FORM.submitButton}
      </button>
    </form>
  );
};

const ComparisonBar = ({ gaji, ump, rataRataUpah }) => {
  const max = Math.max(gaji || 0, ump || 0, rataRataUpah || 0);
  const getWidth = (val) => max > 0 ? (val / max) * 100 : 0;

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-3">
        <span className="text-xs text-neutral-600 w-32 flex-shrink-0">{SALARY_RESULT.comparisonBarLabels.gaji}</span>
        <div className="flex-1 h-3 bg-neutral-100 rounded-full overflow-hidden">
          <div className="h-full rounded-full bg-brand-primary transition-all duration-500" style={{ width: `${getWidth(gaji)}%` }} />
        </div>
      </div>
      {ump !== null && (
        <div className="flex items-center gap-3">
          <span className="text-xs text-neutral-600 w-32 flex-shrink-0">{SALARY_RESULT.comparisonBarLabels.ump}</span>
          <div className="flex-1 h-3 bg-neutral-100 rounded-full overflow-hidden">
            <div className="h-full rounded-full bg-neutral-400 transition-all duration-500" style={{ width: `${getWidth(ump)}%` }} />
          </div>
        </div>
      )}
      {rataRataUpah !== null && (
        <div className="flex items-center gap-3">
          <span className="text-xs text-neutral-600 w-32 flex-shrink-0">{SALARY_RESULT.comparisonBarLabels.rataRataUpah}</span>
          <div className="flex-1 h-3 bg-neutral-100 rounded-full overflow-hidden">
            <div className="h-full rounded-full bg-neutral-300 transition-all duration-500" style={{ width: `${getWidth(rataRataUpah)}%` }} />
          </div>
        </div>
      )}
    </div>
  );
};

const StatusLabel = ({ status }) => {
  if (!status) return null;
  const styles = {
    surplus:  'bg-tier-bagus_bg text-tier-bagus',
    cukup:    'bg-blue-100 text-status-cukup',
    paspasan: 'bg-tier-paspasan_bg text-tier-paspasan',
    defisit:  'bg-tier-berat_bg text-tier-berat',
  };

  return (
    <span className={`inline-flex px-4 py-2 rounded-full text-sm font-semibold ${styles[status]}`}>
      {SALARY_RESULT.statusLabels[status]}
    </span>
  );
};

const CashflowCard = ({ pengeluaran, cashflow, khlNull }) => {
  if (khlNull) {
    return (
      <div className="bg-white rounded-xl border border-neutral-200 p-6 shadow-sm">
        <p className="text-sm text-neutral-400 italic">{SALARY_RESULT.cashflow.khlNull}</p>
      </div>
    );
  }

  const isPositive = cashflow >= 0;

  return (
    <div className="bg-white rounded-xl border border-neutral-200 p-6 shadow-sm">
      <h3 className="text-sm font-semibold text-neutral-800 mb-4">{SALARY_RESULT.cashflow.title}</h3>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <p className="text-xs text-neutral-500 mb-1">{SALARY_RESULT.cashflow.pengeluaran}</p>
          <p className="text-lg font-bold font-mono text-neutral-900">{formatRupiah(pengeluaran)}</p>
        </div>
        <div>
          <p className="text-xs text-neutral-500 mb-1">{isPositive ? SALARY_RESULT.cashflow.sisaPositive : SALARY_RESULT.cashflow.sisaNegative}</p>
          <p className={`text-lg font-bold font-mono ${isPositive ? 'text-tier-bagus' : 'text-tier-berat'}`}>
            {isPositive ? '+' : ''}{formatRupiah(cashflow)}
          </p>
        </div>
      </div>
      <div className="mt-4 p-3 bg-neutral-50 rounded-lg border border-dashed border-neutral-200">
        <p className="text-xs text-neutral-400 italic text-center">{SALARY_RESULT.cashflow.comingSoon}</p>
      </div>
    </div>
  );
};

const ProvinceCardMini = ({ provinceId, onViewProfile }) => {
  const { getProvince, getSourceCitation } = useProvinceData();
  const province = getProvince(provinceId);

  if (!province) return null;

  return (
    <div className="bg-white rounded-xl border border-neutral-200 p-6 shadow-sm mt-6">
      <h3 className="text-lg font-bold text-neutral-900 mb-2">{province.name}</h3>
      <div className="flex justify-between items-center mb-4">
        <span className="text-sm text-neutral-500">UMP: {formatRupiah(province.metrics.ump?.value)}</span>
        <button
          onClick={onViewProfile}
          className="text-sm text-brand-primary hover:underline"
        >
          {SALARY_RESULT.lihatProfil}
        </button>
      </div>
    </div>
  );
};

const SalaryTab = ({ selectedProvinceId, onProvinceSelect }) => {
  const { getProvince } = useProvinceData();
  const [result, setResult] = useState(null);

  const handleSubmit = ({ gaji, tanggungan, provinsiId }) => {
    const province = getProvince(provinsiId);
    if (!province) return;

    const calculated = computeSalaryResult(gaji, tanggungan, province);
    setResult({ gaji, tanggungan, provinsiId, ...calculated });
    onProvinceSelect(provinsiId);
  };

  return (
    <div className="space-y-6">
      <SalaryForm onSubmit={handleSubmit} selectedProvinceId={selectedProvinceId} />

      {result && (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className="bg-white rounded-xl border border-neutral-200 p-6 shadow-sm">
            <ComparisonBar
              gaji={result.gaji}
              ump={result.ump}
              rataRataUpah={result.rataRataUpah}
            />
          </div>

          <div className="flex justify-center">
            <StatusLabel status={result.status} />
          </div>

          <CashflowCard
            pengeluaran={result.pengeluaran}
            cashflow={result.cashflow}
            khlNull={result.khlNull}
          />

          <ProvinceCardMini
            provinceId={result.provinsiId}
            onViewProfile={() => onProvinceSelect(result.provinsiId)}
          />
        </div>
      )}
    </div>
  );
};

export default SalaryTab;
