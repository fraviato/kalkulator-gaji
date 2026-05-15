import React from 'react';

const OPTIONS = [
  { value: 0, icon: '\uD83E\uDDCD', label: 'Tidak ada', desc: 'Hanya saya sendiri' },
  { value: 1, icon: '\uD83D\uDC6B', label: '1 orang', desc: 'Pasangan atau 1 anggota keluarga' },
  { value: 2, icon: '\uD83D\uDC68\u200D\uD83D\uDC69\u200D\uD83D\uDC66', label: '2 orang', desc: '2 anggota keluarga' },
  { value: 3, icon: '\uD83D\uDC68\u200D\uD83D\uDC69\u200D\uD83D\uDC66\u200D\uD83D\uDC66', label: '3 orang', desc: '3 anggota keluarga' },
  { value: 4, icon: '\uD83D\uDC68\u200D\uD83D\uDC69\u200D\uD83D\uDC67\u200D\uD83D\uDC66', label: '4 orang', desc: '4 anggota keluarga' },
  { value: 5, icon: '\uD83D\uDC68\u200D\uD83D\uDC69\u200D\uD83D\uDC67\u200D\uD83D\uDC66', label: 'Lebih dari 4', desc: '5 atau lebih anggota keluarga' },
];

const TanggunganSelector = ({ value, onChange }) => {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
      {OPTIONS.map((opt) => {
        const isSelected = value === opt.value;
        return (
          <div
            key={opt.value}
            onClick={() => onChange(opt.value)}
            className={`
              border rounded-xl p-3 cursor-pointer transition-all
              ${isSelected
                ? 'border-2 border-brand-primary bg-brand-muted'
                : 'border-neutral-200 hover:border-brand-primary'
              }
            `}
          >
            <div className="text-2xl mb-2">{opt.icon}</div>
            <div className="text-sm font-medium text-neutral-800">{opt.label}</div>
            <div className="text-xs text-neutral-500 mt-1">{opt.desc}</div>
          </div>
        );
      })}
    </div>
  );
};

export default TanggunganSelector;
