import React, { useState } from 'react';
import { useProvinceData } from '../../../context/ProvinceContext';
import ResultCard from './ResultCard';

const EmptyCardState = ({ message }) => (
  <div className="flex items-center justify-center h-40 rounded-xl border-2 border-dashed border-neutral-200">
    <p className="text-sm text-neutral-400 text-center px-6">{message}</p>
  </div>
);

const CompareTab = ({ selectedProvinceId, onProvinceChange }) => {
  const { provinces, getProvince } = useProvinceData();
  const [provinceAId, setProvinceAId] = useState(selectedProvinceId || '');
  const [provinceBId, setProvinceBId] = useState('');
  const [salaryDisplay, setSalaryDisplay] = useState('');
  const [salaryRaw, setSalaryRaw] = useState(0);
  const [tanggungan, setTanggungan] = useState(0);

  const provinceA = getProvince(provinceAId);
  const provinceB = getProvince(provinceBId);

  const handleSalaryChange = (e) => {
    const raw = e.target.value.replace(/\D/g, '');
    const num = parseInt(raw, 10);
    setSalaryRaw(num || 0);
    setSalaryDisplay(raw ? `Rp ${new Intl.NumberFormat('id-ID').format(num)}` : '');
  };

  const handleProvinceAChange = (geoId) => {
    setProvinceAId(geoId);
    if (onProvinceChange && geoId) {
      onProvinceChange(geoId);
    }
  };

  const hasSalary = salaryRaw > 0;

  return (
    <div className="flex flex-col gap-4">
      {/* TOP — full width input section */}
      <div className="flex flex-col gap-4">
        <div>
          <h2 className="text-lg font-semibold text-neutral-800">
            Kondisi gajimu sekarang
          </h2>
          <p className="text-sm text-neutral-500 mt-1">
            Masukkan gaji dan pilih provinsimu untuk melihat analisis lengkap.
          </p>
        </div>

        {/* Salary + tanggungan in one row */}
        <div className="flex gap-3">
          <div className="flex-1">
            <input
              type="text"
              placeholder="Rp 0"
              value={salaryDisplay}
              onChange={handleSalaryChange}
              className="w-full px-3 py-3 rounded-lg border border-neutral-200 text-sm bg-white"
            />
          </div>
          <select
            value={tanggungan}
            onChange={e => setTanggungan(Number(e.target.value))}
            className="px-3 py-3 rounded-lg border border-neutral-200 text-sm bg-white"
          >
            {[0, 1, 2, 3, 4, 5].map(n => (
              <option key={n} value={n}>{n} tanggungan{n === 5 ? '+' : ''}</option>
            ))}
          </select>
        </div>
      </div>

      {/* BOTTOM — two columns */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* LEFT — Sekarang tinggal di... */}
        <div className="flex flex-col gap-2">
          <h3 className="text-sm font-semibold text-neutral-700">
            Sekarang tinggal di...
          </h3>

          <select
            value={provinceAId}
            onChange={(e) => handleProvinceAChange(e.target.value)}
            className="w-full px-4 py-3 rounded-lg border border-neutral-200 text-sm bg-white"
          >
            <option value="">Pilih provinsimu sekarang...</option>
            {provinces.map(p => (
              <option key={p.geo_id} value={p.geo_id}>{p.name}</option>
            ))}
          </select>

          {provinceA && hasSalary && (
            <ResultCard province={provinceA} gaji={salaryRaw} tanggungan={tanggungan} />
          )}
          {provinceA && !hasSalary && (
            <EmptyCardState message="Masukkan gaji di atas untuk melihat analisis." />
          )}
        </div>

        {/* RIGHT — Bagaimana jika merantau? */}
        <div className={`flex flex-col gap-2 ${!provinceA ? 'opacity-40 pointer-events-none' : ''}`}>
          <h3 className="text-sm font-semibold text-neutral-700">
            Bagaimana jika merantau?
          </h3>

          {!provinceA && (
            <p className="text-xs text-neutral-400">
              Pilih provinsimu sekarang di sebelah kiri untuk mengaktifkan perbandingan.
            </p>
          )}

          {provinceA && (
            <>
              <select
                value={provinceBId}
                onChange={(e) => setProvinceBId(e.target.value)}
                className="w-full px-4 py-3 rounded-lg border border-neutral-200 text-sm bg-white"
              >
                <option value="">Pilih provinsi tujuan...</option>
                {provinces.map(p => (
                  <option key={p.geo_id} value={p.geo_id}>{p.name}</option>
                ))}
              </select>
              {provinceB && hasSalary
                ? <ResultCard province={provinceB} gaji={salaryRaw} tanggungan={tanggungan} />
                : <EmptyCardState message="Pilih provinsi tujuan untuk membandingkan." />
              }
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default CompareTab;
