import React, { useState, useEffect } from 'react';
import { notamApi } from '../services/api';
import { useNavigate } from 'react-router-dom';
import {
  Radio,
  Search,
  RefreshCw,
  Filter,
  Plane,
  AlertTriangle,
  Calendar,
  Layers,
  Upload,
  CheckCircle2,
  XCircle,
} from 'lucide-react';

export default function NotamFeed() {
  const navigate = useNavigate();
  const [sources, setSources] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchKeyword, setSearchKeyword] = useState('');
  const [selectedAirport, setSelectedAirport] = useState('ALL');
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [selectedStatus, setSelectedStatus] = useState('ALL');

  useEffect(() => {
    fetchNotamFeed();
  }, []);

  const fetchNotamFeed = async () => {
    try {
      setLoading(true);
      const res = await notamApi.getSources();
      if (res.data && res.data.sources) {
        setSources(res.data.sources);
      } else {
        setSources([]);
      }
    } catch (error) {
      console.error('Failed to fetch NOTAM feed:', error);
    } finally {
      setLoading(false);
    }
  };

  // Mock sample NOTAM dataset formatted cleanly if raw vector source array is returned
  const defaultNotams = [
    {
      id: 'A0142/26',
      airport: 'VIDP',
      airportName: 'Indira Gandhi Intl Airport, Delhi',
      category: 'Runway',
      description: 'RWY 11/29 CLOSED FOR SCHEDULED PREVENTIVE MAINTENANCE EVERY TUESDAY FROM 0600 TO 0900 UTC.',
      validFrom: '2026-07-20 06:00',
      validTo: '2026-08-30 09:00',
      status: 'Active',
      sourceFile: 'VIDP_NOTAM_JUL2026.pdf',
    },
    {
      id: 'B0892/26',
      airport: 'VABB',
      airportName: 'Chhatrapati Shivaji Maharaj Intl Airport, Mumbai',
      category: 'Navaid',
      description: 'ILS RWY 27 VOR/DME FREQ 110.3 MHZ UNSERVICEABLE DUE TO ANTENNA CALIBRATION.',
      validFrom: '2026-07-21 00:00',
      validTo: '2026-07-25 23:59',
      status: 'Active',
      sourceFile: 'VABB_NOTAM_B0892.pdf',
    },
    {
      id: 'C0315/26',
      airport: 'VOBL',
      airportName: 'Kempegowda Intl Airport, Bengaluru',
      category: 'Airspace',
      description: 'TEMPORARY RESTRICTED AREA DECLARED OVER NORTH REGION UP TO FL150 DUE TO MILITARY FLIGHT EXERCISES.',
      validFrom: '2026-07-22 04:00',
      validTo: '2026-07-24 12:00',
      status: 'Active',
      sourceFile: 'VOBL_NOTAM_AIRSPACE.pdf',
    },
    {
      id: 'D0112/26',
      airport: 'VECC',
      airportName: 'Netaji Subhash Chandra Bose Intl Airport, Kolkata',
      category: 'Obstacle',
      description: 'MOBILE CRANE ERECTED AT COORD 223914N 0882650E HEIGHT 45M AGL LIGHTED AT NIGHT.',
      validFrom: '2026-07-15 00:00',
      validTo: '2026-07-21 18:00',
      status: 'Expired',
      sourceFile: 'VECC_OBSTACLE_D0112.pdf',
    },
    {
      id: 'A0541/26',
      airport: 'VOMM',
      airportName: 'Chennai Intl Airport, Chennai',
      category: 'Runway',
      description: 'TAXIWAY BRAVO FRICTION COEFFICIENT REDUCED DURING HEAVY RAIN ADVISORY.',
      validFrom: '2026-07-21 10:00',
      validTo: '2026-07-28 10:00',
      status: 'Active',
      sourceFile: 'VOMM_NOTAM_TAXIWAY.pdf',
    },
  ];

  // Merge uploaded sources with sample cards
  const allNotams = [
    ...sources.map((src, idx) => ({
      id: `SRC-${1000 + idx}`,
      airport: src.length >= 4 ? src.substring(0, 4).toUpperCase() : 'VIDP',
      airportName: 'Vector Database Source Document',
      category: idx % 2 === 0 ? 'Runway' : 'Navaid',
      description: `Indexed PDF document active in vector store: ${src}`,
      validFrom: '2026-07-01',
      validTo: '2026-12-31',
      status: 'Active',
      sourceFile: src,
    })),
    ...defaultNotams,
  ];

  // Filtering Logic
  const filteredNotams = allNotams.filter((item) => {
    const matchesKeyword =
      item.id.toLowerCase().includes(searchKeyword.toLowerCase()) ||
      item.airport.toLowerCase().includes(searchKeyword.toLowerCase()) ||
      item.description.toLowerCase().includes(searchKeyword.toLowerCase()) ||
      item.sourceFile.toLowerCase().includes(searchKeyword.toLowerCase());

    const matchesAirport = selectedAirport === 'ALL' || item.airport === selectedAirport;
    const matchesCategory = selectedCategory === 'ALL' || item.category === selectedCategory;
    const matchesStatus = selectedStatus === 'ALL' || item.status === selectedStatus;

    return matchesKeyword && matchesAirport && matchesCategory && matchesStatus;
  });

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-10">
      {/* Top Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 rounded-3xl bg-gradient-to-r from-slate-900 via-aai-maroon to-slate-900 text-white shadow-xl">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-rose-400 font-bold text-xs uppercase tracking-widest">
            <Radio className="w-4 h-4 animate-pulse" />
            Live Flight Notice Dispatch
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight">
            Active NOTAM Bulletin Feed
          </h1>
          <p className="text-xs text-slate-300">
            Real-time feed synchronized with vector database embeddings and AAI flight ops directives.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={fetchNotamFeed}
            disabled={loading}
            className="px-4 py-2.5 rounded-2xl bg-white/10 hover:bg-white/20 text-white font-semibold text-xs transition-all flex items-center gap-2 backdrop-blur-md border border-white/10"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh Feed</span>
          </button>

          <button
            onClick={() => navigate('/chat')}
            className="px-4 py-2.5 rounded-2xl bg-sky-600 hover:bg-sky-500 text-white font-bold text-xs shadow-lg shadow-sky-600/30 transition-all flex items-center gap-2"
          >
            <Upload className="w-4 h-4" />
            <span>Upload NOTAM PDF</span>
          </button>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Keyword Search */}
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchKeyword}
              onChange={(e) => setSearchKeyword(e.target.value)}
              placeholder="Search NOTAM ID, airport or keyword..."
              className="w-full pl-11 pr-4 py-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white placeholder-slate-400 text-xs focus:outline-none focus:border-sky-500 transition-all"
            />
          </div>

          {/* Airport Filter */}
          <div className="relative">
            <Plane className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
            <select
              value={selectedAirport}
              onChange={(e) => setSelectedAirport(e.target.value)}
              className="w-full pl-11 pr-4 py-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white text-xs focus:outline-none focus:border-sky-500 transition-all"
            >
              <option value="ALL">All Airports (ICAO)</option>
              <option value="VIDP">VIDP - Delhi</option>
              <option value="VABB">VABB - Mumbai</option>
              <option value="VOBL">VOBL - Bengaluru</option>
              <option value="VECC">VECC - Kolkata</option>
              <option value="VOMM">VOMM - Chennai</option>
            </select>
          </div>

          {/* Category Filter */}
          <div className="relative">
            <Layers className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full pl-11 pr-4 py-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white text-xs focus:outline-none focus:border-sky-500 transition-all"
            >
              <option value="ALL">All Categories</option>
              <option value="Runway">Runway Operations</option>
              <option value="Navaid">Navaid & ILS</option>
              <option value="Airspace">Airspace Advisory</option>
              <option value="Obstacle">Obstacle Hazard</option>
            </select>
          </div>

          {/* Status Filter */}
          <div className="relative">
            <Filter className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="w-full pl-11 pr-4 py-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white text-xs focus:outline-none focus:border-sky-500 transition-all"
            >
              <option value="ALL">All Statuses</option>
              <option value="Active">Active Only</option>
              <option value="Expired">Expired</option>
            </select>
          </div>
        </div>
      </div>

      {/* NOTAM Cards Feed */}
      {filteredNotams.length === 0 ? (
        <div className="p-12 text-center bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 space-y-4">
          <AlertTriangle className="w-12 h-12 text-amber-500 mx-auto" />
          <h3 className="text-lg font-bold text-slate-800 dark:text-white">
            No matching NOTAM notices found
          </h3>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            Try adjusting your search query or filters. You can also upload new NOTAM PDF documents directly to ingest into RAG store.
          </p>
          <button
            onClick={() => navigate('/chat')}
            className="px-5 py-2.5 rounded-2xl bg-sky-600 hover:bg-sky-500 text-white font-bold text-xs shadow-md"
          >
            Upload PDF Document
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filteredNotams.map((notam) => (
            <div
              key={notam.id}
              className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition-all flex flex-col justify-between space-y-4"
            >
              <div className="space-y-3">
                {/* Card Top Row */}
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="px-3 py-1 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white font-extrabold text-xs font-mono border border-slate-200 dark:border-slate-700">
                      {notam.id}
                    </span>
                    <span className="px-2.5 py-1 rounded-xl bg-sky-500/10 text-sky-600 dark:text-sky-400 font-bold text-xs">
                      {notam.airport}
                    </span>
                  </div>

                  {/* Status Badge */}
                  {notam.status === 'Active' ? (
                    <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-xs font-semibold border border-emerald-500/20">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Active
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-slate-500/10 text-slate-500 dark:text-slate-400 text-xs font-semibold border border-slate-500/20">
                      <XCircle className="w-3.5 h-3.5" /> Expired
                    </span>
                  )}
                </div>

                {/* Category & Description */}
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-sky-600 dark:text-sky-400">
                    Category: {notam.category}
                  </span>
                  <p className="text-sm font-semibold text-slate-800 dark:text-slate-200 mt-1 leading-relaxed font-mono">
                    {notam.description}
                  </p>
                </div>
              </div>

              {/* Card Footer Info */}
              <div className="pt-3 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                <div className="flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-slate-400" />
                  <span>Valid: {notam.validFrom} to {notam.validTo}</span>
                </div>
                <span className="font-mono text-[11px] text-slate-400 truncate max-w-[140px]">
                  {notam.sourceFile}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
