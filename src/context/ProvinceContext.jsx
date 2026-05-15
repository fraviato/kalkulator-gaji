import React, { createContext, useContext, useState, useEffect, useMemo, useCallback } from 'react';
import rawData from '../data/provinces.json';
import { enrichProvinces } from '../utils/calculations';

const ProvinceContext = createContext(null);

export function DataProvider({ children }) {
  const [provinces, setProvinces] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    try {
      const enriched = enrichProvinces(rawData.provinces);
      setProvinces(enriched);
      setIsLoading(false);
    } catch (err) {
      console.error('Failed to enrich provinces:', err);
      setError('Gagal memuat data provinsi.');
      setIsLoading(false);
    }
  }, []);

  const getProvince = useCallback((geoId) => {
    return provinces.find(p => p.geo_id === geoId) || null;
  }, [provinces]);

  const sourceMap = useMemo(() => {
    const map = {};
    if (rawData.metadata?.sources) {
      rawData.metadata.sources.forEach(s => {
        map[s.key] = s;
      });
    }
    return map;
  }, []);

  const getSourceCitation = useCallback((sourceKey) => {
    const source = sourceMap[sourceKey];
    if (!source) return '';
    const period = source.period ? `${source.period} ` : '';
    return `${source.label}, ${period}${source.year}`;
  }, [sourceMap]);

  const value = useMemo(() => ({
    provinces,
    getProvince,
    isLoading,
    error,
    getSourceCitation,
  }), [provinces, getProvince, isLoading, error, getSourceCitation]);

  return (
    <ProvinceContext.Provider value={value}>
      {children}
    </ProvinceContext.Provider>
  );
}

export function useProvinceData() {
  const context = useContext(ProvinceContext);
  if (!context) {
    throw new Error('useProvinceData must be used within a DataProvider');
  }
  return context;
}
