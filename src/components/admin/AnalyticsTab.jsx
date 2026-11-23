import React, { useState, useRef, useEffect } from 'react';
import {
  IndianRupee,
  TrendingUp,
  UserMinus,
  Sparkles,
  Download,
  BarChart3,
  Plus,
  Users,
} from 'lucide-react';
import { MONTHLY_ANALYTICS, BRANCH_MONTHLY_ANALYTICS } from './initialData';
import { saveAddonToFirestore } from '../../services/firestoreService';

const CATEGORY_PALETTE = [
  '#00B84A',
  '#172C83',
  '#009B3E',
  '#2440B5',
  '#059669',
  '#D97706',
  '#7C3AED',
  '#DC2626',
  '#0891B2',
  '#DB2777',
  '#EA580C',
  '#4F46E5',
];

const getCategoryColor = (serviceName = '') => {
  let hash = 0;
  for (let i = 0; i < serviceName.length; i++) {
    hash = (hash << 5) - hash + serviceName.charCodeAt(i);
    hash |= 0;
  }
  const colorIdx = Math.abs(hash) % CATEGORY_PALETTE.length;
  return CATEGORY_PALETTE[colorIdx];
};

export default function AnalyticsTab({ members = [], plans = [], addonRevenue = [], setAddonRevenue, activeBranchId = 'all', showToast }) {
  const [selectedService, setSelectedService] = useState('Massage');
  const [logAmount, setLogAmount] = useState('1500');
  const [isAddonDropdownOpen, setIsAddonDropdownOpen] = useState(false);
  const [isAddingCustom, setIsAddingCustom] = useState(false);
  const [newAddonName, setNewAddonName] = useState('');
  const dropdownRef = useRef(null);

  const [addonOptions, setAddonOptions] = useState(() => {
    try {
      const saved = localStorage.getItem('rf_custom_addon_options');
      if (saved) return JSON.parse(saved);
    } catch {}
    return [
      'Personal Training',
      'Massage',
      'Steam Bath',
      'Zumba',
      'Yoga',
    ];
  });

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsAddonDropdownOpen(false);
        setIsAddingCustom(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleAddCustomAddon = () => {
    const trimmed = newAddonName.trim();
    if (!trimmed) return;
    if (!addonOptions.includes(trimmed)) {
      const updated = [...addonOptions, trimmed];
      setAddonOptions(updated);
      try {
        localStorage.setItem('rf_custom_addon_options', JSON.stringify(updated));
      } catch {}
    }
    setSelectedService(trimmed);
    setNewAddonName('');
  };

  const handleDeleteAddonOption = (optionName, e) => {
    if (e) e.stopPropagation();
    const updated = addonOptions.filter((o) => o !== optionName);
    setAddonOptions(updated);
    try {
      localStorage.setItem('rf_custom_addon_options', JSON.stringify(updated));
    } catch {}
    if (selectedService === optionName) {
      setSelectedService(updated[0] || '');
    }
  };

  const normalizedBranch = activeBranchId === 'vijaynagar' ? 'branch2' : activeBranchId;

  // Filter real members strictly based on the active branch
  const scopedMembers =
    normalizedBranch === 'all'
      ? members
      : members.filter((m) => m.branchId === normalizedBranch || (normalizedBranch === 'branch2' && m.branchId === 'branch2'));

  const activeMembers = scopedMembers.filter((m) => m.status === 'Active');
  const deactivatedMembers = scopedMembers.filter((m) => m.status === 'Deactivated');

  // Filter real add-ons based on the active branch
  const scopedAddons = (addonRevenue || []).filter((a) =>
    normalizedBranch === 'all' ? true : (a.branchId === normalizedBranch || (normalizedBranch === 'branch2' && a.branchId === 'branch2'))
  );

  // Real Add-ons grouped by service name (purely from user's live logs in Firestore)
  const aggregatedAddons = Object.values(
    scopedAddons.reduce((acc, item) => {
      if (!acc[item.service]) {
        acc[item.service] = { ...item, sessions: Number(item.sessions) || 1, revenue: Number(item.revenue) || 0 };
      } else {
        acc[item.service] = {
          ...acc[item.service],
          sessions: acc[item.service].sessions + (Number(item.sessions) || 1),
          revenue: acc[item.service].revenue + (Number(item.revenue) || 0),
        };
      }
      return acc;
    }, {})
  );

  // Total subscription revenue calculated purely from active members' plans
  const totalSubscriptionRev = activeMembers.reduce((sum, m) => {
    const p = plans.find((pl) => pl.id === m.planId);
    return sum + Number(m.price || m.planPrice || p?.price || 0);
  }, 0);

  const totalAddonRev = aggregatedAddons.reduce((sum, a) => sum + a.revenue, 0);
  const totalSessionsBooked = aggregatedAddons.reduce((sum, a) => sum + a.sessions, 0);

  // Generate dynamic 6-month trailing window based on current date
  const generatePastMonths = (count = 6) => {
    const result = [];
    const now = new Date();
    for (let i = count - 1; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const year = d.getFullYear();
      const monthNum = String(d.getMonth() + 1).padStart(2, '0');
      const monthKey = `${year}-${monthNum}`;
      const monthShort = d.toLocaleString('en-US', { month: 'short' });
      result.push({ key: monthKey, month: monthShort, year, fullLabel: `${monthShort} ${year}` });
    }
    return result;
  };

  const pastMonths = generatePastMonths(6);
  const currentMonthKey = new Date().toISOString().slice(0, 7);

  // 100% Real Monthly Trends calculated directly from Firestore members and real addon logs
  const chartSeries = pastMonths.map(({ key, month, year, fullLabel }) => {
    // Real members whose joinDate falls in this month
    const monthJoinedMembers = scopedMembers.filter((m) => m.joinDate && m.joinDate.startsWith(key));
    const newMembers = monthJoinedMembers.length;

    // Real subscription revenue: sum of plan prices of members who joined in this month
    const subscriptionRev = monthJoinedMembers.reduce((sum, m) => {
      const p = plans.find((pl) => pl.id === m.planId);
      const price = Number(m.price || m.planPrice || p?.price || 0);
      return sum + price;
    }, 0);

    // Real addon revenue logged for this month
    const monthAddons = scopedAddons.filter((a) => {
      const dStr = (a.date || a.createdAt || a.updatedAt || '');
      return typeof dStr === 'string' && dStr.startsWith(key);
    });
    const addonRev = monthAddons.reduce((sum, a) => sum + (Number(a.revenue) || 0), 0);

    // Real churned members whose status is Deactivated and expiry/deactivation was in this month
    const churned = scopedMembers.filter((m) => {
      if (m.status !== 'Deactivated') return false;
      if (m.deactivatedAt) return m.deactivatedAt.startsWith(key);
      if (m.expiryDate) return m.expiryDate.startsWith(key);
      return false;
    }).length;

    return {
      month,
      year,
      fullLabel,
      subscriptionRev,
      addonRev,
      newMembers,
      churned,
    };
  });

  const totalNewMembersThisMonth = scopedMembers.filter(
    (m) => m.joinDate && m.joinDate.startsWith(currentMonthKey)
  ).length;
  const churnedCount = deactivatedMembers.length;
  const churnRate =
    scopedMembers.length > 0 ? ((churnedCount / scopedMembers.length) * 100).toFixed(1) : '0.0';

  const maxMonthlyRev = Math.max(1, ...chartSeries.map((d) => d.subscriptionRev + d.addonRev));
  const maxGrowth = Math.max(1, ...chartSeries.map((d) => Math.max(d.newMembers, d.churned)));
  const maxAddon = Math.max(1, ...aggregatedAddons.map((a) => a.revenue));

  const handleLogAddon = (e) => {
    e.preventDefault();
    const amt = Number(logAmount);
    if (!amt || amt <= 0) return;
    const targetBranch = normalizedBranch === 'all' ? 'vishrambag' : normalizedBranch;
    const existing = (addonRevenue || []).find(
      (a) => a.service === selectedService && a.branchId === targetBranch
    );
    const assignedColor = existing?.color || getCategoryColor(selectedService);
    const updatedAddon = existing
      ? { ...existing, sessions: existing.sessions + 1, revenue: existing.revenue + amt }
      : {
          id: `ao-${Date.now()}`,
          branchId: targetBranch,
          service: selectedService,
          sessions: 1,
          revenue: amt,
          color: assignedColor,
        };

    saveAddonToFirestore(updatedAddon).catch(console.warn);

    if (setAddonRevenue) {
      setAddonRevenue((prev = []) => {
        const filtered = prev.filter(
          (a) => !(a.service === selectedService && a.branchId === targetBranch)
        );
        return [...filtered, updatedAddon];
      });
    }
    showToast?.(`Logged ₹${amt.toLocaleString('en-IN')} under ${selectedService} add-on revenue`);
  };

  const handleExportCSV = () => {
    const rows = [
      ['Month', 'Subscription Revenue (INR)', 'Add-on Revenue (INR)', 'New Members', 'Churned Members'],
      ...chartSeries.map((r) => [r.month, r.subscriptionRev, r.addonRev, r.newMembers, r.churned]),
    ];
    const csv = rows.map((r) => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Respire_Fitness_${activeBranchId}_Analytics_Report.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Exported Revenue & Analytics Report (CSV)');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Header Row */}
      <div
        className="tab-header-row"
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '14px',
        }}
      >
        <div>
          <h2
            className="tab-header-title"
            style={{ fontSize: '1.55rem', fontWeight: 900, color: '#0F172A', marginBottom: '4px' }}
          >
            Revenue & Analytics Reporting
          </h2>
          <p style={{ fontSize: '0.88rem', color: '#64748B' }}>
            Track Subscription Revenue, Add-on Services (Massage, Zumba, Yoga, Steam Bath), Member Growth, and Churn.
          </p>
        </div>

        <button
          onClick={handleExportCSV}
          className="btn btn-primary btn-sm tab-header-btn"
          style={{ borderRadius: '10px' }}
        >
          <Download size={16} />
          <span>Export CSV Report</span>
        </button>
      </div>

      {/* 4 Core KPI Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '18px' }}>
        <div
          style={{
            background: 'linear-gradient(135deg, #00D256 0%, #008A37 100%)',
            borderRadius: '18px',
            padding: '22px',
            color: '#FFFFFF',
            boxShadow: '0 14px 28px rgba(0, 184, 74, 0.25)',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
            <span style={{ fontSize: '0.74rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.06em', color: '#D1FAE5' }}>
              Subscription Revenue
            </span>
            <IndianRupee size={18} color="#FFFFFF" />
          </div>
          <div style={{ fontSize: '1.85rem', fontWeight: 900, marginBottom: '4px' }}>
            ₹{totalSubscriptionRev.toLocaleString('en-IN')}
          </div>
          <div style={{ fontSize: '0.76rem', color: '#ECFDF5', fontWeight: 600 }}>
            {activeMembers.length} Active Member{activeMembers.length === 1 ? '' : 's'} enrolled
          </div>
        </div>

        <div
          style={{
            backgroundColor: '#FFFFFF',
            border: '1.5px solid rgba(23, 44, 131, 0.2)',
            borderRadius: '18px',
            padding: '22px',
            boxShadow: '0 8px 22px rgba(15, 23, 42, 0.04)',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
            <span style={{ fontSize: '0.74rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.06em', color: '#172C83' }}>
              Add-on Revenue
            </span>
            <Sparkles size={18} color="#172C83" />
          </div>
          <div style={{ fontSize: '1.85rem', fontWeight: 900, color: '#0F172A', marginBottom: '4px' }}>
            ₹{totalAddonRev.toLocaleString('en-IN')}
          </div>
          <div style={{ fontSize: '0.76rem', color: '#008A38', fontWeight: 700 }}>
            {totalSessionsBooked} booking{totalSessionsBooked === 1 ? '' : 's'} logged live
          </div>
        </div>

        <div
          style={{
            backgroundColor: '#FFFFFF',
            border: '1.5px solid rgba(0, 184, 74, 0.2)',
            borderRadius: '18px',
            padding: '22px',
            boxShadow: '0 8px 22px rgba(15, 23, 42, 0.04)',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
            <span style={{ fontSize: '0.74rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.06em', color: '#008A38' }}>
              Member Growth
            </span>
            <TrendingUp size={18} color="#00B84A" />
          </div>
          <div style={{ fontSize: '1.85rem', fontWeight: 900, color: '#0F172A', marginBottom: '4px' }}>
            +{totalNewMembersThisMonth}
          </div>
          <div style={{ fontSize: '0.76rem', color: '#008A38', fontWeight: 700 }}>
            Joined this month ({new Date().toLocaleString('en-US', { month: 'short', year: 'numeric' })})
          </div>
        </div>

        <div
          style={{
            backgroundColor: '#FFFFFF',
            border: '1.5px solid rgba(220, 38, 38, 0.2)',
            borderRadius: '18px',
            padding: '22px',
            boxShadow: '0 8px 22px rgba(15, 23, 42, 0.04)',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
            <span style={{ fontSize: '0.74rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.06em', color: '#DC2626' }}>
              Member Churn
            </span>
            <UserMinus size={18} color="#DC2626" />
          </div>
          <div style={{ fontSize: '1.85rem', fontWeight: 900, color: '#0F172A', marginBottom: '4px' }}>
            {churnedCount} <span style={{ fontSize: '0.95rem', color: '#DC2626', fontWeight: 800 }}>({churnRate}%)</span>
          </div>
          <div style={{ fontSize: '0.76rem', color: '#64748B', fontWeight: 600 }}>
            {churnedCount} member{churnedCount === 1 ? '' : 's'} deactivated
          </div>
        </div>
      </div>

      {/* Charts Row: Revenue Chart + Add-on Breakdown */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '20px' }}>
        {/* 6-Month Subscription vs Add-on Revenue Bar Chart */}
        <div
          style={{
            backgroundColor: '#FFFFFF',
            border: '1px solid #E2E8F0',
            borderRadius: '20px',
            padding: '24px',
            boxShadow: '0 6px 20px rgba(15, 23, 42, 0.04)',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px', flexWrap: 'wrap', gap: '10px' }}>
            <div>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 900, color: '#0F172A', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <BarChart3 size={18} color="#00B84A" /> Monthly Revenue Trend
              </h3>
              <p style={{ fontSize: '0.78rem', color: '#64748B' }}>Subscription vs Add-on Services (INR)</p>
            </div>
            <div style={{ display: 'flex', gap: '12px', fontSize: '0.74rem', fontWeight: 700 }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', color: '#008A38' }}>
                <span style={{ width: '10px', height: '10px', borderRadius: '3px', backgroundColor: '#00B84A' }} /> Subscription
              </span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', color: '#172C83' }}>
                <span style={{ width: '10px', height: '10px', borderRadius: '3px', backgroundColor: '#172C83' }} /> Add-ons
              </span>
            </div>
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'flex-end',
              justifyContent: 'space-between',
              height: '210px',
              gap: '12px',
              paddingTop: '16px',
              borderBottom: '1px solid #E2E8F0',
              paddingBottom: '10px',
            }}
          >
            {chartSeries.map((d) => {
              const totalRev = d.subscriptionRev + d.addonRev;
              const subH = maxMonthlyRev > 0 && d.subscriptionRev > 0 ? Math.max(10, Math.round((d.subscriptionRev / maxMonthlyRev) * 100)) : 0;
              const addH = maxMonthlyRev > 0 && d.addonRev > 0 ? Math.max(10, Math.round((d.addonRev / maxMonthlyRev) * 100)) : 0;
              return (
                <div
                  key={`${d.month}-${d.year}`}
                  style={{
                    flex: 1,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    height: '100%',
                    justifyContent: 'flex-end',
                    gap: '6px',
                  }}
                >
                  <span style={{ fontSize: '0.7rem', fontWeight: 800, color: '#0F172A' }}>
                    {totalRev >= 1000 ? `₹${(totalRev / 1000).toFixed(totalRev % 1000 === 0 ? 0 : 1)}k` : `₹${totalRev}`}
                  </span>
                  <div style={{ display: 'flex', alignItems: 'flex-end', gap: '4px', height: '145px', width: '100%', justifyContent: 'center' }}>
                    <div
                      title={`Subscription: ₹${d.subscriptionRev.toLocaleString('en-IN')}`}
                      style={{
                        width: '16px',
                        height: d.subscriptionRev > 0 ? `${subH}%` : '3px',
                        background: d.subscriptionRev > 0 ? 'linear-gradient(180deg, #00D256 0%, #008A37 100%)' : '#E2E8F0',
                        borderRadius: '5px 5px 2px 2px',
                        transition: 'height 0.35s ease',
                      }}
                    />
                    <div
                      title={`Add-ons: ₹${d.addonRev.toLocaleString('en-IN')}`}
                      style={{
                        width: '16px',
                        height: d.addonRev > 0 ? `${addH}%` : '3px',
                        background: d.addonRev > 0 ? 'linear-gradient(180deg, #2440B5 0%, #172C83 100%)' : '#E2E8F0',
                        borderRadius: '5px 5px 2px 2px',
                        transition: 'height 0.35s ease',
                      }}
                    />
                  </div>
                  <span style={{ fontSize: '0.74rem', fontWeight: 700, color: '#64748B' }}>{d.month}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Add-on Services Revenue Breakdown */}
        <div
          style={{
            backgroundColor: '#FFFFFF',
            border: '1px solid #E2E8F0',
            borderRadius: '20px',
            padding: '24px',
            boxShadow: '0 6px 20px rgba(15, 23, 42, 0.04)',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
          }}
        >
          <div>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 900, color: '#0F172A', marginBottom: '4px' }}>
              Add-on Services Revenue Breakdown
            </h3>
            <p style={{ fontSize: '0.78rem', color: '#64748B', marginBottom: '18px' }}>
              Income generated from Massage, Zumba, Yoga, Steam Bath & PT
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '18px' }}>
              {aggregatedAddons.length === 0 ? (
                <div
                  style={{
                    padding: '28px 16px',
                    textAlign: 'center',
                    backgroundColor: '#F8FAFC',
                    borderRadius: '12px',
                    border: '1.5px dashed #CBD5E1',
                  }}
                >
                  <Sparkles size={24} color="#94A3B8" style={{ marginBottom: '6px' }} />
                  <div style={{ fontSize: '0.84rem', fontWeight: 800, color: '#334155' }}>
                    अजून कोणत्याही Add-on ची नोंद नाही
                  </div>
                  <div style={{ fontSize: '0.76rem', color: '#64748B', marginTop: '3px' }}>
                    खालील फॉर्ममधून सर्व्हिस निवडून ₹ रक्कम Log करा.
                  </div>
                </div>
              ) : (
                aggregatedAddons.map((item) => {
                  const pct = maxAddon > 0 ? Math.round((item.revenue / maxAddon) * 100) : 0;
                  return (
                    <div key={item.service}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.84rem', marginBottom: '5px' }}>
                        <span style={{ fontWeight: 800, color: '#0F172A' }}>
                          {item.service} <span style={{ fontSize: '0.74rem', color: '#64748B', fontWeight: 600 }}>({item.sessions} booking{item.sessions === 1 ? '' : 's'})</span>
                        </span>
                        <span style={{ fontWeight: 900, color: '#008A38' }}>
                          ₹{item.revenue.toLocaleString('en-IN')}
                        </span>
                      </div>
                      <div style={{ width: '100%', height: '8px', borderRadius: '999px', backgroundColor: '#F1F5F9', overflow: 'hidden' }}>
                        <div
                          style={{
                            width: `${pct}%`,
                            height: '100%',
                            borderRadius: '999px',
                            backgroundColor: item.color || getCategoryColor(item.service),
                            transition: 'width 0.35s ease',
                          }}
                        />
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Quick Add-on Payment Logger */}
          <form
            onSubmit={handleLogAddon}
            style={{
              display: 'flex',
              gap: '8px',
              paddingTop: '14px',
              borderTop: '1px solid #F1F5F9',
              flexWrap: 'wrap',
              alignItems: 'center',
            }}
          >
            {/* In-place Custom Add-on Dropdown matching MembersTab */}
            <div ref={dropdownRef} style={{ position: 'relative', flex: '1 1 200px', minWidth: '180px' }}>
              <button
                type="button"
                onClick={() => setIsAddonDropdownOpen(!isAddonDropdownOpen)}
                style={{
                  width: '100%',
                  height: '38px',
                  padding: '0 12px',
                  borderRadius: '9px',
                  border: '1.5px solid #CBD5E1',
                  fontSize: '0.84rem',
                  backgroundColor: '#FFFFFF',
                  color: '#0F172A',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  cursor: 'pointer',
                  textAlign: 'left',
                  boxSizing: 'border-box',
                }}
              >
                <span style={{ fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {selectedService ? selectedService : '-- Select Add-on Service --'}
                </span>
                <span style={{ fontSize: '0.65rem', color: '#64748B', marginLeft: '6px', flexShrink: 0 }}>
                  {isAddonDropdownOpen ? '▲' : '▼'}
                </span>
              </button>

              {/* Dropdown Panel */}
              {isAddonDropdownOpen && (
                <div
                  style={{
                    position: 'absolute',
                    top: '100%',
                    left: 0,
                    right: 0,
                    zIndex: 50,
                    marginTop: '3px',
                    border: '1.5px solid #CBD5E1',
                    borderRadius: '9px',
                    backgroundColor: '#FFFFFF',
                    overflow: 'hidden',
                    boxShadow: '0 10px 25px rgba(0, 0, 0, 0.12)',
                    maxHeight: '220px',
                    overflowY: 'auto',
                  }}
                >
                  {addonOptions.map((ao) => {
                    const isSelected = selectedService === ao;
                    return (
                      <div
                        key={ao}
                        onClick={() => {
                          setSelectedService(ao);
                          setIsAddonDropdownOpen(false);
                        }}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          padding: '8px 12px',
                          borderBottom: '1px solid #F1F5F9',
                          cursor: 'pointer',
                          backgroundColor: isSelected ? '#F8FAFC' : '#FFFFFF',
                          color: '#0F172A',
                          fontWeight: isSelected ? 700 : 500,
                          fontSize: '0.84rem',
                          transition: 'background 0.12s ease',
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.backgroundColor = '#F1F5F9';
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.backgroundColor = isSelected ? '#F8FAFC' : '#FFFFFF';
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <span style={{ color: '#0F172A', fontWeight: 800, width: '12px', fontSize: '0.82rem' }}>
                            {isSelected ? '✓' : '+'}
                          </span>
                          <span>{ao}</span>
                        </div>

                        <button
                          type="button"
                          onClick={(e) => handleDeleteAddonOption(ao, e)}
                          style={{
                            width: '18px',
                            height: '18px',
                            borderRadius: '50%',
                            backgroundColor: '#F1F5F9',
                            border: 'none',
                            color: '#64748B',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: '0.65rem',
                            cursor: 'pointer',
                            fontWeight: 800,
                            lineHeight: 1,
                            padding: 0,
                            transition: 'all 0.15s',
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.backgroundColor = '#FEE2E2';
                            e.currentTarget.style.color = '#DC2626';
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.backgroundColor = '#F1F5F9';
                          }}
                        >
                          ✕
                        </button>
                      </div>
                    );
                  })}

                  {/* Bottom Add Custom Service Row */}
                  <div
                    style={{
                      padding: '7px 12px',
                      backgroundColor: '#FFFFFF',
                    }}
                  >
                    {isAddingCustom ? (
                      <div style={{ display: 'flex', gap: '6px' }}>
                        <input
                          type="text"
                          placeholder="Type service name..."
                          value={newAddonName}
                          onChange={(e) => setNewAddonName(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              handleAddCustomAddon();
                              setIsAddingCustom(false);
                            }
                          }}
                          autoFocus
                          style={{
                            flex: 1,
                            padding: '5px 8px',
                            borderRadius: '6px',
                            border: '1.5px solid #CBD5E1',
                            fontSize: '0.8rem',
                            backgroundColor: '#FFFFFF',
                            color: '#0F172A',
                          }}
                        />
                        <button
                          type="button"
                          onClick={() => {
                            handleAddCustomAddon();
                            setIsAddingCustom(false);
                          }}
                          style={{
                            padding: '5px 10px',
                            borderRadius: '6px',
                            backgroundColor: '#0F172A',
                            color: '#FFFFFF',
                            fontSize: '0.75rem',
                            fontWeight: 700,
                            border: 'none',
                            cursor: 'pointer',
                          }}
                        >
                          Add
                        </button>
                        <button
                          type="button"
                          onClick={() => setIsAddingCustom(false)}
                          style={{
                            padding: '5px 8px',
                            borderRadius: '6px',
                            backgroundColor: '#F1F5F9',
                            color: '#64748B',
                            fontSize: '0.75rem',
                            fontWeight: 700,
                            border: '1px solid #CBD5E1',
                            cursor: 'pointer',
                          }}
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setIsAddingCustom(true)}
                        style={{
                          background: 'none',
                          border: 'none',
                          padding: '2px 0',
                          color: '#334155',
                          fontSize: '0.82rem',
                          fontWeight: 700,
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '5px',
                        }}
                      >
                        <span>+ Add Custom Service</span>
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>

            <input
              type="number"
              min="100"
              value={logAmount}
              onChange={(e) => setLogAmount(e.target.value)}
              placeholder="Amount ₹"
              style={{ width: '90px', height: '38px', padding: '0 10px', borderRadius: '8px', border: '1.5px solid #CBD5E1', fontSize: '0.84rem', boxSizing: 'border-box' }}
            />
            <button
              type="submit"
              style={{
                height: '38px',
                padding: '0 16px',
                borderRadius: '8px',
                background: 'linear-gradient(135deg, #00D256 0%, #008A37 100%)',
                color: '#FFFFFF',
                fontSize: '0.82rem',
                fontWeight: 800,
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
                border: 'none',
                cursor: 'pointer',
                whiteSpace: 'nowrap',
              }}
            >
              <Plus size={14} /> Log ₹
            </button>
          </form>
        </div>
      </div>

      {/* Member Growth vs Churn Chart */}
      <div
        style={{
          backgroundColor: '#FFFFFF',
          border: '1px solid #E2E8F0',
          borderRadius: '20px',
          padding: '24px',
          boxShadow: '0 6px 20px rgba(15, 23, 42, 0.04)',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px', flexWrap: 'wrap', gap: '10px' }}>
          <div>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 900, color: '#0F172A', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Users size={18} color="#00B84A" /> Member Growth vs Churn Analysis
            </h3>
            <p style={{ fontSize: '0.78rem', color: '#64748B' }}>
              Compare monthly new member enrollments against members leaving the gym
            </p>
          </div>
          <div style={{ display: 'flex', gap: '14px', fontSize: '0.76rem', fontWeight: 700 }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', color: '#008A38' }}>
              <span style={{ width: '10px', height: '10px', borderRadius: '3px', backgroundColor: '#00B84A' }} /> New Members
            </span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', color: '#DC2626' }}>
              <span style={{ width: '10px', height: '10px', borderRadius: '3px', backgroundColor: '#EF4444' }} /> Churned
            </span>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))', gap: '14px' }}>
          {chartSeries.map((row) => {
            const growthPct = maxGrowth > 0 && row.newMembers > 0 ? Math.round((row.newMembers / maxGrowth) * 100) : 0;
            const churnPct = maxGrowth > 0 && row.churned > 0 ? Math.round((row.churned / maxGrowth) * 100) : 0;
            return (
              <div
                key={`${row.month}-${row.year}`}
                style={{
                  backgroundColor: '#F8FAFC',
                  border: '1px solid #E2E8F0',
                  borderRadius: '14px',
                  padding: '14px',
                }}
              >
                <div style={{ fontSize: '0.82rem', fontWeight: 800, color: '#0F172A', marginBottom: '10px' }}>
                  {row.month} {row.year}
                </div>
                <div style={{ marginBottom: '8px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.74rem', fontWeight: 700, color: '#008A38', marginBottom: '4px' }}>
                    <span>Growth</span>
                    <span>{row.newMembers > 0 ? `+${row.newMembers}` : '0'}</span>
                  </div>
                  <div style={{ height: '6px', borderRadius: '99px', backgroundColor: '#E2E8F0' }}>
                    <div style={{ width: `${growthPct}%`, height: '100%', borderRadius: '99px', backgroundColor: '#00B84A' }} />
                  </div>
                </div>
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.74rem', fontWeight: 700, color: '#DC2626', marginBottom: '4px' }}>
                    <span>Churn</span>
                    <span>{row.churned > 0 ? `-${row.churned}` : '0'}</span>
                  </div>
                  <div style={{ height: '6px', borderRadius: '99px', backgroundColor: '#E2E8F0' }}>
                    <div style={{ width: `${churnPct}%`, height: '100%', borderRadius: '99px', backgroundColor: '#EF4444' }} />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
