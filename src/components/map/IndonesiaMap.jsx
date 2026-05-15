import React, { useState, useEffect, useRef, useMemo } from 'react';
import { RefreshCcw, Plus, Minus, Move, RotateCcw } from 'lucide-react';

// GeoJSON source: github.com/denyherianto (indonesia-38-provinces.geojson)
// Originally fetched at runtime — bundled locally for reliability
import geoData from '../../data/indonesia-provinces.json';

const NEUTRAL_FILL = '#e8e8e0'; // neutral.200
const HOVER_FILL = '#bfdbfe';   // blue-200 — stronger hover
const SELECTED_FILL = '#1d4ed8'; // brand.primary

const IndonesiaMap = ({ selectedProvinceId, onProvinceClick, colorMap = {} }) => {
  const [loading, setLoading] = useState(true);
  const [hoveredName, setHoveredName] = useState(null);
  const [transform, setTransform] = useState({ k: 1, x: 0, y: 0 });
  const selectedCentroidRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);
  const dragStart = useRef({ x: 0, y: 0 });
  const svgRef = useRef(null);

  useEffect(() => {
    // GeoJSON is imported statically, so loading is immediate
    setLoading(false);
  }, []);

  // Map Scroll Lock & Zoom Logic
  useEffect(() => {
    const svgElement = svgRef.current;
    if (!svgElement) return;

    const handleWheelNative = (e) => {
      e.preventDefault();
      const scaleFactor = 1.1;
      const direction = e.deltaY > 0 ? (1 / scaleFactor) : scaleFactor;
      handleZoom(direction);
    };

    svgElement.addEventListener('wheel', handleWheelNative, { passive: false });
    return () => {
      svgElement.removeEventListener('wheel', handleWheelNative);
    };
  }, []);

  // Projection Helper
  const project = (lon, lat) => {
    const width = 800;
    const height = 350;
    const minLon = 95.0;
    const maxLon = 141.5;
    const minLat = -11.0;
    const maxLat = 6.5;

    const x = ((lon - minLon) / (maxLon - minLon)) * width;
    const y = ((maxLat - lat) / (maxLat - minLat)) * height;
    return [x, y];
  };

  const getCentroid = (geometry) => {
    let totalX = 0, totalY = 0, count = 0;
    const addPoints = (ring) => {
      ring.forEach(point => {
        const [x, y] = project(point[0], point[1]);
        totalX += x;
        totalY += y;
        count++;
      });
    };
    if (geometry.type === "Polygon") {
      geometry.coordinates.forEach(ring => addPoints(ring));
    } else if (geometry.type === "MultiPolygon") {
      geometry.coordinates.forEach(poly => poly.forEach(ring => addPoints(ring)));
    }
    return count > 0 ? { x: totalX / count, y: totalY / count } : { x: 400, y: 175 };
  };

  const getBounds = (geometry) => {
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    const expand = (ring) => {
      ring.forEach(point => {
        const [x, y] = project(point[0], point[1]);
        minX = Math.min(minX, x);
        minY = Math.min(minY, y);
        maxX = Math.max(maxX, x);
        maxY = Math.max(maxY, y);
      });
    };
    if (geometry.type === "Polygon") {
      geometry.coordinates.forEach(ring => expand(ring));
    } else if (geometry.type === "MultiPolygon") {
      geometry.coordinates.forEach(poly => poly.forEach(ring => expand(ring)));
    }
    if (minX === Infinity) return null;
    return { minX, minY, maxX, maxY, width: maxX - minX, height: maxY - minY };
  };

  const getProvinceIdByFeature = (properties) => {
    const geoName = properties.PROVINSI || properties.Provinsi || properties.NAME_1 || properties.name || "";
    if (!geoName) return null;
    
    let clean = geoName.toLowerCase().trim();
    clean = clean.replace(/^propinsi\s+/, "").replace(/^provinsi\s+/, "").replace(/^daerah istimewa\s+/, "").replace(/^di\s+/, "");
    clean = clean.replace("nusatenggara", "nusa tenggara");

    if (clean.includes("papua barat daya")) return "PAPUBARDA";
    if (clean.includes("papua barat") && !clean.includes("daya")) return "PAPUABAR";
    if (clean.includes("papua selatan")) return "PAPUSEL";
    if (clean.includes("papua tengah")) return "PAPUTENG";
    if (clean.includes("papua pegunungan")) return "PAPUPEG";
    if (clean === "papua" || clean === "irian jaya") return "PAPUA";

    if (clean.includes("kepulauan riau") || clean.includes("kep. riau")) return "KEPRI";
    if (clean === "riau") return "RIAU"; 

    if (clean.includes("bangka") || clean.includes("belitung")) return "BABEL";

    if (clean.includes("maluku utara")) return "MALUT";
    if (clean === "maluku") return "MALUKU";

    if (clean.includes("barat") && clean.includes("nusa tenggara")) return "NTB";
    if (clean.includes("timur") && clean.includes("nusa tenggara")) return "NTT";

    if (clean.includes("jakarta")) return "DKI";
    if (clean.includes("yogyakarta") || clean.includes("jogja")) return "DIY";
    if (clean.includes("banten")) return "BANTEN";
    if (clean.includes("bali")) return "BALI";
    if (clean.includes("jawa barat")) return "JABAR";
    if (clean.includes("jawa tengah")) return "JATENG";
    if (clean.includes("jawa timur")) return "JATIM";

    if (clean.includes("aceh") || clean.includes("nanggroe")) return "ACEH";
    if (clean.includes("sumatera utara") || clean.includes("sumatra utara")) return "SUMUT";
    if (clean.includes("sumatera barat") || clean.includes("sumatra barat")) return "SUMBAR";
    if (clean.includes("jambi")) return "JAMBI";
    if (clean.includes("sumatera selatan") || clean.includes("sumatra selatan")) return "SUMSEL";
    if (clean.includes("bengkulu")) return "BENGKULU";
    if (clean.includes("lampung")) return "LAMPUNG";

    if (clean.includes("kalimantan barat")) return "KALBAR";
    if (clean.includes("kalimantan tengah")) return "KALTENG";
    if (clean.includes("kalimantan selatan")) return "KALSEL";
    if (clean.includes("kalimantan timur")) return "KALTIM";
    if (clean.includes("kalimantan utara")) return "KALTARA";

    if (clean.includes("gorontalo")) return "GORONTALO";
    if (clean.includes("sulawesi utara")) return "SULUT";
    if (clean.includes("sulawesi tengah")) return "SULTENG";
    if (clean.includes("sulawesi barat")) return "SULBAR";
    if (clean.includes("sulawesi selatan")) return "SULSEL";
    if (clean.includes("sulawesi tenggara")) return "SULTRA";

    return null;
  };

  const isFeatureActive = (featureProvId, selectedId) => {
    return featureProvId && selectedId && featureProvId === selectedId;
  };

  useEffect(() => {
    if (!geoData || !selectedProvinceId) {
      setTransform({ k: 1, x: 0, y: 0 });
      selectedCentroidRef.current = null;
      return;
    }

    const feature = geoData.features.find(f => {
      const fId = getProvinceIdByFeature(f.properties);
      return isFeatureActive(fId, selectedProvinceId);
    });

    if (feature) {
      const center = getCentroid(feature.geometry);
      selectedCentroidRef.current = center;
      const bounds = getBounds(feature.geometry);
      const padding = 60;
      let scale = 4.0;
      if (bounds && bounds.width > 0 && bounds.height > 0) {
        const scaleX = (800 - padding * 2) / bounds.width;
        const scaleY = (350 - padding * 2) / bounds.height;
        scale = Math.min(scaleX, scaleY, 8);
      }
      const tx = 400 - (center.x * scale);
      const ty = 175 - (center.y * scale);
      setTransform({ k: scale, x: tx, y: ty });
    } else {
      setTransform({ k: 1, x: 0, y: 0 });
      selectedCentroidRef.current = null;
    }
  }, [selectedProvinceId]);

  const handleZoom = (factor) => {
    setTransform(prev => {
      const newScale = Math.max(0.5, Math.min(prev.k * factor, 12));
      let newX, newY;
      if (selectedCentroidRef.current) {
        newX = 400 - (selectedCentroidRef.current.x * newScale);
        newY = 175 - (selectedCentroidRef.current.y * newScale);
      } else {
        const centerX = 400;
        const centerY = 175;
        newX = centerX - (centerX - prev.x) * (newScale / prev.k);
        newY = centerY - (centerY - prev.y) * (newScale / prev.k);
      }
      return { k: newScale, x: newX, y: newY };
    });
  };

  const handleResetMap = () => {
    setTransform({ k: 1, x: 0, y: 0 });
    onProvinceClick(''); 
  };

  const handleMouseDown = (e) => {
    e.preventDefault();
    setIsDragging(true);
    dragStart.current = { x: e.clientX, y: e.clientY };
  };

  const handleMouseMove = (e) => {
    if (!isDragging) return;
    const dx = e.clientX - dragStart.current.x;
    const dy = e.clientY - dragStart.current.y;
    setTransform(prev => ({ ...prev, x: prev.x + dx, y: prev.y + dy }));
    dragStart.current = { x: e.clientX, y: e.clientY };
  };

  const handleMouseUp = () => setIsDragging(false);

  const generatePath = (geometry) => {
    if (!geometry) return "";
    let pathStr = "";
    const processRing = (ring) => {
      let d = "";
      ring.forEach((point, i) => {
        const [x, y] = project(point[0], point[1]);
        d += (i === 0 ? "M" : "L") + `${x.toFixed(1)},${y.toFixed(1)} `;
      });
      d += "Z ";
      return d;
    };
    if (geometry.type === "Polygon") {
      geometry.coordinates.forEach(ring => { pathStr += processRing(ring); });
    } else if (geometry.type === "MultiPolygon") {
      geometry.coordinates.forEach(poly => poly.forEach(ring => { pathStr += processRing(ring); }));
    }
    return pathStr;
  };

  if (loading) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center text-neutral-400 bg-neutral-50">
        <RefreshCcw className="w-8 h-8 animate-spin mb-2 text-brand-primary" />
        <span className="text-xs font-medium">Memuat Peta...</span>
      </div>
    );
  }

  return (
    <div className="relative w-full h-full group overflow-hidden rounded-3xl bg-neutral-50/30 border border-neutral-200">
      
      <div className="absolute right-3 top-1/2 -translate-y-1/2 flex flex-col gap-1 z-20">
        <button onClick={() => handleZoom(1.2)} className="bg-white border border-neutral-200 p-1.5 rounded-t-lg hover:bg-neutral-50 active:bg-neutral-100 transition text-neutral-600 shadow-sm" title="Zoom In"><Plus className="w-4 h-4" /></button>
        <div className="h-[1px] w-full bg-neutral-200"></div>
        <button onClick={() => handleZoom(0.8)} className="bg-white border border-neutral-200 p-1.5 rounded-b-lg hover:bg-neutral-50 active:bg-neutral-100 transition text-neutral-600 shadow-sm" title="Zoom Out"><Minus className="w-4 h-4" /></button>
      </div>

      <div className="absolute top-3 left-3 z-20 flex flex-col gap-2">
         <div className="bg-white/90 backdrop-blur px-2 py-1 rounded text-[10px] text-neutral-500 flex items-center gap-1 shadow-sm border border-neutral-100 w-fit pointer-events-none opacity-50 hover:opacity-100 transition-opacity">
            <Move className="w-3 h-3" /> Geser Peta
         </div>
      </div>

      {/* RESET BUTTON (POJOK KIRI BAWAH) */}
      <div className="absolute bottom-3 left-3 z-20">
         <button 
           onClick={handleResetMap}
           className="bg-brand-primary text-white px-3 py-1.5 rounded-full text-xs font-semibold shadow-md hover:bg-brand-secondary active:scale-95 transition flex items-center gap-1.5"
         >
           <RotateCcw className="w-3 h-3" /> Reset Peta
         </button>
      </div>

      {hoveredName && (
        <div className="absolute top-4 left-1/2 -translate-x-1/2 z-20 pointer-events-none">
          <div className="bg-neutral-800/90 backdrop-blur text-white text-xs px-3 py-1.5 rounded-full shadow-lg flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-brand-primary"/>
            {hoveredName}
          </div>
        </div>
      )}

      <svg 
        ref={svgRef}
        viewBox="0 0 800 350" 
        className={`w-full h-full drop-shadow-sm ${isDragging ? 'cursor-grabbing' : 'cursor-grab'}`}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
      >
        <g style={{ transition: isDragging ? 'none' : 'transform 0.5s cubic-bezier(0.2, 0.8, 0.2, 1)', transform: `translate(${transform.x}px, ${transform.y}px) scale(${transform.k})` }}>
          {geoData && geoData.features.map((feature, idx) => {
            const provId = getProvinceIdByFeature(feature.properties);
            const isSelected = isFeatureActive(provId, selectedProvinceId);
            
            let displayName = feature.properties.PROVINSI || feature.properties.Propinsi || "Unknown";
            displayName = displayName.replace("NusaTenggara", "Nusa Tenggara");

            const isHovered = hoveredName === displayName;

            let fill = NEUTRAL_FILL;
            if (colorMap && colorMap[provId]) {
              fill = colorMap[provId];
            } else if (isSelected) {
              fill = SELECTED_FILL;
            } else if (isHovered) {
              fill = HOVER_FILL;
            }
            if (!provId) fill = '#f5f5f0'; // neutral.100

            return (
              <path
                key={idx}
                d={generatePath(feature.geometry)}
                fill={fill}
                stroke={isSelected ? '#ffffff' : 'white'}
                strokeWidth={isSelected ? 1.5 / transform.k : 0.5 / transform.k} 
                className="province-path"
                onMouseEnter={() => setHoveredName(displayName)}
                onMouseLeave={() => setHoveredName(null)}
                onClick={(e) => {
                  if (isDragging) return; 
                  e.stopPropagation(); 
                  if (provId) onProvinceClick(provId);
                }}
              />
            );
          })}
        </g>
      </svg>
    </div>
  );
};

export default IndonesiaMap;
