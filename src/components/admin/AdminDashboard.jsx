import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Users,
  CreditCard,
  Dumbbell,
  BarChart3,
  LogOut,
  Menu,
  X,
  CheckCircle2,
  ShieldCheck,
  Bell,
  ArrowLeft,
  Building2,
  MessageSquare,
  Settings,
  AlertTriangle,
} from 'lucide-react';
import {
  BRANCHES,
  INITIAL_PLANS,
  INITIAL_ADDON_REVENUE,
} from './initialData';
import {
  seedInitialDataIfEmpty,
  purgeAllDummyDataFromFirestore,
  subscribeToCollection,
  deduplicateById,
} from '../../services/firestoreService';
import { useAuth } from '../../context/AuthContext';
import BranchesTab from './BranchesTab';
import MembersTab from './MembersTab';
import PlansRenewalsTab from './PlansRenewalsTab';
import TrainersTab from './TrainersTab';
import AnalyticsTab from './AnalyticsTab';
import InquiriesTab from './InquiriesTab';
import SettingsTab from './SettingsTab';

export default function AdminDashboard({ adminInfo: propAdminInfo, onLogout: propOnLogout, plans: propPlans, setPlans: propSetPlans }) {
  const { adminSession: contextAdminSession, logout } = useAuth();
  const navigate = useNavigate();

  const adminInfo = propAdminInfo || contextAdminSession;
  const isSuperAdmin = adminInfo?.role === 'Super Admin';

  const [selectedBranch, setSelectedBranch] = useState(
    isSuperAdmin ? 'all' : adminInfo?.branchId || 'vishrambag'
  );
  const [activeTab, setActiveTab] = useState(isSuperAdmin ? 'branches' : 'members');
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [toast, setToast] = useState('');
  const [settingsSubTab, setSettingsSubTab] = useState('home');
  const [settingsMenuOpen, setSettingsMenuOpen] = useState(true);

  // Keep branch locked to manager's branch or allow super admin to switch
  useEffect(() => {
    if (adminInfo) {
      if (adminInfo.role === 'Super Admin') {
        setSelectedBranch((prev) => (prev ? prev : 'all'));
      } else if (adminInfo.branchId) {
        setSelectedBranch(adminInfo.branchId);
      }
    }
  }, [adminInfo]);

  // Prevent branch managers from accessing super-admin-only tabs
  useEffect(() => {
    if (!isSuperAdmin && (activeTab === 'settings' || activeTab === 'branches')) {
      setActiveTab('members');
    }
  }, [isSuperAdmin, activeTab]);

  // Clean state - strictly direct from Firebase Firestore, ZERO localStorage
  const [members, setMembers] = useState([]);
  const [trainers, setTrainers] = useState([]);
  const [addonRevenue, setAddonRevenue] = useState([]);
  const [inquiries, setInquiries] = useState([]);
  const [addonRequests, setAddonRequests] = useState([]);

  // Managed plans (synced live from Firestore)
  const [localPlans, setLocalPlans] = useState(INITIAL_PLANS);
  const plans = propPlans || localPlans;
  const setPlans = propSetPlans || setLocalPlans;

  // Real-time Firestore sync & database cleaning
  useEffect(() => {
    // 0. Purge all legacy dummy data keys from browser localStorage
    const keysToPurge = [
      'rf_admin_members_v3',
      'rf_admin_trainers_v3',
      'rf_admin_addons_v3',
      'rf_admin_members',
      'rf_admin_trainers',
      'rf_official_plans_v2',
      'rf_official_plans_v3',
    ];
    keysToPurge.forEach((key) => {
      try {
        localStorage.removeItem(key);
      } catch (e) {
        // ignore
      }
    });

    // 1. Purge legacy dummy documents and seed official plans
    purgeAllDummyDataFromFirestore().catch(console.warn);
    seedInitialDataIfEmpty().catch(console.warn);

    // 2. Subscribe to Firestore members collection
    const unsubMembers = subscribeToCollection('members', (data) => {
      setMembers(deduplicateById(data || []));
    });

    // 3. Subscribe to Firestore trainers collection
    const unsubTrainers = subscribeToCollection('trainers', (data) => {
      setTrainers(deduplicateById(data || []));
    });

    // 4. Subscribe to Firestore plans collection
    const unsubPlans = subscribeToCollection('plans', (data) => {
      if (data && data.length > 0) {
        setPlans(deduplicateById(data));
      }
    });

    // 5. Subscribe to Firestore addons collection
    const unsubAddons = subscribeToCollection('addons', (data) => {
      setAddonRevenue(deduplicateById(data || []));
    });

    // 6. Subscribe to Firestore inquiries collection (real-time website leads)
    const unsubInquiries = subscribeToCollection('inquiries', (data) => {
      setInquiries(deduplicateById(data || []));
    });

    // 7. Subscribe to Firestore addon_requests collection (Android app booking approvals)
    const unsubAddonRequests = subscribeToCollection('addon_requests', (data) => {
      setAddonRequests(deduplicateById(data || []));
    });

    return () => {
      if (unsubMembers) unsubMembers();
      if (unsubTrainers) unsubTrainers();
      if (unsubPlans) unsubPlans();
      if (unsubAddons) unsubAddons();
      if (unsubInquiries) unsubInquiries();
      if (unsubAddonRequests) unsubAddonRequests();
    };
  }, []);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3200);
  };

  const handleLogout = async () => {
    if (propOnLogout) {
      propOnLogout();
    }
    await logout();
    navigate('/login', { replace: true });
  };

  // Scope records to selectedBranch
  const effectiveBranchId = isSuperAdmin ? selectedBranch : adminInfo?.branchId || 'vishrambag';
  const currentBranchMeta = BRANCHES.find((b) => b.id === effectiveBranchId);

  const scopedMembers =
    effectiveBranchId === 'all'
      ? members
      : members.filter((m) => m.branchId === effectiveBranchId);
  const scopedTrainers =
    effectiveBranchId === 'all'
      ? trainers
      : trainers.filter((t) => t.branchId === effectiveBranchId);
  const scopedAddons =
    effectiveBranchId === 'all'
      ? addonRevenue
      : addonRevenue.filter(
          (a) =>
            a.branchId === effectiveBranchId ||
            (effectiveBranchId === 'branch2' && a.branchId === 'vijaynagar') ||
            (effectiveBranchId === 'vijaynagar' && a.branchId === 'branch2')
        );

  const activeMembersCount = scopedMembers.filter((m) => m.status === 'Active').length;
  const pendingMembersCount = scopedMembers.filter((m) => m.status === 'Pending').length;
  const pendingTrainersCount = scopedTrainers.filter((t) => t.status === 'Pending').length;
  const expiringCount = scopedMembers.filter((m) => {
    if (m.status !== 'Active' || !m.expiryDate) return false;
    const diff = Math.ceil(
      (new Date(m.expiryDate) - new Date()) / (1000 * 60 * 60 * 24)
    );
    return diff <= 15;
  }).length;

  const newInquiriesCount = inquiries.filter((inq) => inq.status === 'New').length;
  const pendingBookingsCount = addonRequests.filter((r) => r.status === 'Pending').length;
  const totalNewLeads = newInquiriesCount + pendingBookingsCount;

  const navItems = [
    ...(isSuperAdmin
      ? [{ id: 'branches', label: 'Branches & Managers', icon: Building2, badge: BRANCHES.length }]
      : []),
    {
      id: 'members',
      label: 'Member Management',
      icon: Users,
      badge: pendingMembersCount > 0 ? `${pendingMembersCount} Pending` : activeMembersCount,
    },
    {
      id: 'plans',
      label: 'Plans & Renewals',
      icon: CreditCard,
      badge: expiringCount > 0 ? `${expiringCount} Due` : null,
    },
    {
      id: 'trainers',
      label: 'Trainer Management',
      icon: Dumbbell,
      badge: pendingTrainersCount > 0 ? `${pendingTrainersCount} Pending` : scopedTrainers.length,
    },
    {
      id: 'inquiries',
      label: 'Website Inquiries',
      icon: MessageSquare,
      badge: totalNewLeads > 0 ? `${totalNewLeads} New` : null,
    },
    { id: 'analytics', label: 'Revenue & Analytics', icon: BarChart3, badge: null },
    ...(isSuperAdmin
      ? [{ id: 'settings', label: 'Website Settings', icon: Settings, badge: 'CMS' }]
      : []),
  ];

  const handleInspectBranch = (branchId) => {
    setSelectedBranch(branchId);
    setActiveTab('members');
    const b = BRANCHES.find((br) => br.id === branchId);
    showToast(`Switched view to ${b?.name || branchId}`);
  };

  const SidebarContent = () => (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        backgroundColor: '#FFFFFF',
        color: '#0F172A',
        userSelect: 'none',
      }}
    >
      {/* 1. FIXED BRAND HEADER — Never clipped, never scrolled away */}
      <div
        style={{
          flexShrink: 0,
          padding: '20px 18px 16px',
          borderBottom: '1px solid #F1F5F9',
          backgroundColor: '#FFFFFF',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px' }}>
          <img
            src="/respire_logo_web.png"
            alt="Respire Fitness"
            style={{
              height: '42px',
              width: 'auto',
              maxWidth: '185px',
              objectFit: 'contain',
              display: 'block',
            }}
            onError={(e) => {
              e.target.onerror = null;
              e.target.src = '/respire_logo_transparent.png';
            }}
          />
          {/* Mobile drawer close button */}
          <button
            onClick={() => setMobileSidebarOpen(false)}
            className="admin-mobile-toggle"
            aria-label="Close sidebar"
            style={{
              background: '#F1F5F9',
              border: 'none',
              borderRadius: '8px',
              color: '#64748B',
              cursor: 'pointer',
              padding: '6px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <X size={18} />
          </button>
        </div>

        {/* Active Branch Display - Only show when a specific branch is active; Never show 'All Branches' */}
        {selectedBranch !== 'all' && (currentBranchMeta || adminInfo?.branchName) && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '9px 12px',
              borderRadius: '10px',
              backgroundColor: 'rgba(0, 184, 74, 0.08)',
              border: '1px solid rgba(0, 184, 74, 0.25)',
              fontSize: '0.78rem',
              color: '#008A38',
              fontWeight: 800,
            }}
          >
            <Building2 size={14} color="#008A38" style={{ flexShrink: 0 }} />
            <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {currentBranchMeta?.name || adminInfo?.branchName}
            </span>
          </div>
        )}
      </div>

      {/* 2. SCROLLABLE NAVIGATION LINKS */}
      <div
        className="admin-sidebar-scroll"
        style={{
          flex: 1,
          overflowY: 'auto',
          padding: '16px 12px',
          backgroundColor: '#FFFFFF',
        }}
      >
        <div
          style={{
            fontSize: '0.65rem',
            fontWeight: 800,
            letterSpacing: '0.08em',
            color: '#94A3B8',
            textTransform: 'uppercase',
            padding: '0 8px 10px',
          }}
        >
          Navigation
        </div>

        <nav style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            const isDueBadge = item.id === 'plans' && String(item.badge || '').includes('Due');
            const isNewBadge = item.id === 'inquiries' && String(item.badge || '').includes('New');

            return (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id);
                  setMobileSidebarOpen(false);
                }}
                style={{
                  width: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '10px 12px',
                  borderRadius: '10px',
                  background: active
                    ? 'linear-gradient(135deg, #00D256 0%, #008A38 100%)'
                    : 'transparent',
                  color: active ? '#FFFFFF' : '#475569',
                  fontWeight: active ? 800 : 600,
                  fontSize: '0.86rem',
                  textAlign: 'left',
                  border: 'none',
                  boxShadow: active ? '0 4px 14px rgba(0, 184, 74, 0.28)' : 'none',
                  cursor: 'pointer',
                  transition: 'all 0.18s ease',
                }}
                onMouseEnter={(e) => {
                  if (!active) {
                    e.currentTarget.style.backgroundColor = '#F8FAFC';
                    e.currentTarget.style.color = '#0F172A';
                  }
                }}
                onMouseLeave={(e) => {
                  if (!active) {
                    e.currentTarget.style.backgroundColor = 'transparent';
                    e.currentTarget.style.color = '#475569';
                  }
                }}
              >
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
                  <Icon
                    size={17}
                    color={active ? '#FFFFFF' : '#64748B'}
                    style={{ flexShrink: 0 }}
                  />
                  <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {item.label}
                  </span>
                </span>

                {item.badge !== null && (
                  <span
                    style={{
                      padding: '2px 8px',
                      borderRadius: '999px',
                      fontSize: '0.68rem',
                      fontWeight: 700,
                      flexShrink: 0,
                      letterSpacing: '0.02em',
                      ...(isDueBadge
                        ? {
                            backgroundColor: '#FEF3C7',
                            border: '1px solid #FDE68A',
                            color: '#B45309',
                          }
                        : isNewBadge
                        ? {
                            backgroundColor: '#EFF6FF',
                            border: '1px solid #BFDBFE',
                            color: '#1D4ED8',
                          }
                        : active
                        ? {
                            backgroundColor: 'rgba(255, 255, 255, 0.25)',
                            border: '1px solid rgba(255, 255, 255, 0.4)',
                            color: '#FFFFFF',
                          }
                        : {
                            backgroundColor: '#F1F5F9',
                            border: '1px solid #E2E8F0',
                            color: '#64748B',
                          }),
                    }}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* 3. PINNED BOTTOM FOOTER */}
      <div
        style={{
          flexShrink: 0,
          padding: '14px 14px 18px',
          borderTop: '1px solid #F1F5F9',
          backgroundColor: '#FFFFFF',
        }}
      >
        {/* Logout Option Only */}
        <button
          onClick={handleLogout}
          style={{
            width: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px',
            padding: '11px 16px',
            borderRadius: '10px',
            backgroundColor: '#FEF2F2',
            border: '1px solid #FECACA',
            color: '#DC2626',
            fontSize: '0.86rem',
            fontWeight: 800,
            cursor: 'pointer',
            transition: 'all 0.18s ease',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = '#DC2626';
            e.currentTarget.style.color = '#FFFFFF';
            e.currentTarget.style.borderColor = '#DC2626';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = '#FEF2F2';
            e.currentTarget.style.color = '#DC2626';
            e.currentTarget.style.borderColor = '#FECACA';
          }}
        >
          <LogOut size={16} />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );

  return (
    <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: '#F8FAFC' }}>
      {/* Desktop Persistent White Executive Sidebar */}
      <aside
        style={{
          width: '264px',
          backgroundColor: '#FFFFFF',
          color: '#0F172A',
          flexShrink: 0,
          position: 'sticky',
          top: 0,
          height: '100vh',
          display: 'none',
          borderRight: '1px solid #E2E8F0',
          zIndex: 90,
        }}
        className="admin-desktop-sidebar"
      >
        <SidebarContent />
      </aside>

      {/* Mobile Drawer Sidebar */}
      {mobileSidebarOpen && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 1000,
            backgroundColor: 'rgba(15, 23, 42, 0.45)',
            backdropFilter: 'blur(4px)',
            display: 'flex',
          }}
          onClick={() => setMobileSidebarOpen(false)}
        >
          <div
            style={{
              width: '280px',
              backgroundColor: '#FFFFFF',
              height: '100%',
              boxShadow: '4px 0 28px rgba(15, 23, 42, 0.15)',
              display: 'flex',
              flexDirection: 'column',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <SidebarContent />
          </div>
        </div>
      )}

      {/* Main Content Column */}
      <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
        {/* Crisp White Top Header Bar */}
        <header
          className="admin-header"
          style={{
            backgroundColor: '#FFFFFF',
            borderBottom: '1px solid #E2E8F0',
            padding: '14px 28px',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '14px',
            position: 'sticky',
            top: 0,
            zIndex: 100,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <button
              onClick={() => setMobileSidebarOpen(true)}
              className="admin-mobile-toggle"
              style={{
                padding: '8px',
                borderRadius: '8px',
                backgroundColor: '#F1F5F9',
                color: '#0F172A',
                border: 'none',
                cursor: 'pointer',
              }}
            >
              <Menu size={20} />
            </button>
            <div>
              <div
                style={{
                  fontSize: '0.72rem',
                  fontWeight: 800,
                  color: '#008A38',
                  textTransform: 'uppercase',
                  letterSpacing: '0.07em',
                }}
              >
                {currentBranchMeta
                  ? `${currentBranchMeta.name} • ${currentBranchMeta.phone}`
                  : 'Super Admin Master Control'}
              </div>
              <div style={{ fontSize: '1.05rem', fontWeight: 900, color: '#0F172A' }}>
                {isSuperAdmin
                  ? 'Super Admin Dashboard'
                  : `${currentBranchMeta?.shortName || 'Branch'} Manager Dashboard`}
              </div>
            </div>
          </div>

          <div className="admin-header-right" style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
            {/* Super Admin Live Branch Switcher */}
            {isSuperAdmin && (
              <div
                className="admin-branch-switcher"
                style={{
                  display: 'inline-flex',
                  backgroundColor: '#F1F5F9',
                  padding: '4px',
                  borderRadius: '10px',
                  border: '1px solid #E2E8F0',
                  gap: '4px',
                }}
              >
                {[
                  { id: 'all', shortLabel: 'All Branches', mobileLabel: 'All' },
                  { id: 'vishrambag', shortLabel: 'Vishrambag', mobileLabel: 'Vishrambag' },
                  { id: 'branch2', shortLabel: 'Vijaynagar', mobileLabel: 'Vijaynagar' },
                ].map((opt) => {
                  const active = selectedBranch === opt.id;
                  return (
                    <button
                      key={opt.id}
                      onClick={() => setSelectedBranch(opt.id)}
                      className={`branch-pill ${active ? 'active' : ''}`}
                      style={{
                        padding: '6px 12px',
                        borderRadius: '7px',
                        border: 'none',
                        fontSize: '0.76rem',
                        fontWeight: 800,
                        backgroundColor: active ? '#008A38' : 'transparent',
                        color: active ? '#FFFFFF' : '#475569',
                        cursor: 'pointer',
                        transition: 'all 0.2s ease',
                      }}
                    >
                      <span className="branch-label-desktop">{opt.shortLabel}</span>
                      <span className="branch-label-mobile">{opt.mobileLabel}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </header>

        {/* Active Module Area */}
        <main
          className="admin-main-container"
          style={{
            padding: '26px 28px 60px',
            maxWidth: '1320px',
            width: '100%',
            margin: '0 auto',
          }}
        >
          {activeTab === 'branches' && isSuperAdmin && (
            <BranchesTab
              members={members}
              trainers={trainers}
              plans={plans}
              onSelectBranch={handleInspectBranch}
            />
          )}

          {activeTab === 'members' && (
            <MembersTab
              members={scopedMembers}
              setMembers={setMembers}
              plans={plans}
              trainers={scopedTrainers}
              activeBranchId={effectiveBranchId}
              isSuperAdmin={isSuperAdmin}
              showToast={showToast}
            />
          )}

          {activeTab === 'plans' && (
            <PlansRenewalsTab
              plans={plans}
              setPlans={setPlans}
              members={scopedMembers}
              setMembers={setMembers}
              showToast={showToast}
              isSuperAdmin={isSuperAdmin}
              activeBranchId={effectiveBranchId}
            />
          )}

          {activeTab === 'trainers' && (
            <TrainersTab
              trainers={scopedTrainers}
              setTrainers={setTrainers}
              members={scopedMembers}
              setMembers={setMembers}
              activeBranchId={effectiveBranchId}
              isSuperAdmin={isSuperAdmin}
              showToast={showToast}
            />
          )}

          {activeTab === 'inquiries' && (
            <InquiriesTab
              inquiries={inquiries}
              setInquiries={setInquiries}
              addonRequests={addonRequests}
              setAddonRequests={setAddonRequests}
              activeBranchId={effectiveBranchId}
              showToast={showToast}
            />
          )}

          {activeTab === 'analytics' && (
            <AnalyticsTab
              members={scopedMembers}
              plans={plans}
              addonRevenue={scopedAddons}
              setAddonRevenue={setAddonRevenue}
              activeBranchId={effectiveBranchId}
              showToast={showToast}
            />
          )}

          {activeTab === 'settings' && isSuperAdmin && (
            <SettingsTab
              activeSubTab={settingsSubTab}
              onSubTabChange={setSettingsSubTab}
              showToast={showToast}
            />
          )}
        </main>
      </div>

      {/* Live Toast Feedback */}
      {toast && (() => {
        const isErrorToast = toast.startsWith('❌') || toast.startsWith('Error') || toast.startsWith('Access denied');
        const isWarningToast = toast.startsWith('⚠️') || toast.startsWith('Could not');
        const accentColor = isErrorToast ? '#EF4444' : isWarningToast ? '#F59E0B' : '#00C952';
        return (
          <div
            style={{
              position: 'fixed',
              bottom: '24px',
              right: '24px',
              backgroundColor: '#0F172A',
              color: '#FFFFFF',
              padding: '12px 20px',
              borderRadius: '12px',
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              boxShadow: '0 10px 30px rgba(0, 0, 0, 0.25)',
              zIndex: 4000,
              borderLeft: `4px solid ${accentColor}`,
              fontSize: '0.88rem',
              fontWeight: 700,
              maxWidth: '420px',
            }}
          >
            {(isErrorToast || isWarningToast) ? (
              <AlertTriangle size={18} color={accentColor} style={{ flexShrink: 0 }} />
            ) : (
              <CheckCircle2 size={18} color="#00C952" style={{ flexShrink: 0 }} />
            )}
            <span>{toast}</span>
          </div>
        );
      })()}

      <style>{`
        @media (min-width: 992px) {
          .admin-desktop-sidebar {
            display: block !important;
          }
          .admin-mobile-toggle {
            display: none !important;
          }
        }
        .admin-sidebar-scroll::-webkit-scrollbar {
          width: 5px;
        }
        .admin-sidebar-scroll::-webkit-scrollbar-track {
          background: transparent;
        }
        .admin-sidebar-scroll::-webkit-scrollbar-thumb {
          background: rgba(0, 0, 0, 0.08);
          border-radius: 4px;
        }
        .admin-sidebar-scroll::-webkit-scrollbar-thumb:hover {
          background: rgba(0, 0, 0, 0.16);
        }
      `}</style>
    </div>
  );
}
