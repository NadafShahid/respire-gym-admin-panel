import React, { useState, useEffect } from 'react';
import {
  Plus,
  Edit3,
  Trash2,
  Bell,
  RefreshCw,
  AlertTriangle,
  CheckCircle2,
  Calendar,
  X,
  Info,
  Dumbbell,
  Award,
  Save,
} from 'lucide-react';
import { OFFICIAL_FEE_RULES, PERSONAL_TRAINING_RATES } from './initialData';
import { savePlanToFirestore, deletePlanFromFirestore, saveMemberToFirestore } from '../../services/firestoreService';
import { db } from '../../firebase';
import { doc, onSnapshot, setDoc } from 'firebase/firestore';

const DEFAULT_PT_RATES = {
  vishrambag: {
    categories: [
      {
        id: 'pt-vb-general',
        title: 'GENERAL PERSONAL TRAINING',
        badge: 'Certified Coach',
        alternatePrice: 7000,
        dailyPrice: 10000,
        pricing: [
          { planName: 'Alternate Days', price: 7000, priceDisplay: '₹7,000/-', duration: '1 Month' },
          { planName: 'Daily Personal Training', price: 10000, priceDisplay: '₹10,000/-', duration: '1 Month' },
        ],
      },
      {
        id: 'pt-vb-premium',
        title: 'PREMIUM PERSONAL TRAINING',
        badge: 'Elite Specialist',
        alternatePrice: 9000,
        dailyPrice: 13000,
        isPremium: true,
        pricing: [
          { planName: 'Alternate Days', price: 9000, priceDisplay: '₹9,000/-', duration: '1 Month' },
          { planName: 'Daily Personal Training', price: 13000, priceDisplay: '₹13,000/-', duration: '1 Month' },
        ],
      },
    ],
  },
  branch2: {
    categories: [
      {
        id: 'pt-vjn-junior',
        title: 'JUNIOR PERSONAL TRAINER',
        badge: 'Junior Coach',
        alternatePrice: 4500,
        dailyPrice: 8000,
        pricing: [
          { planName: 'Alternate Days', price: 4500, priceDisplay: '₹4,500/-', duration: '1 Month' },
          { planName: 'Daily Personal Training', price: 8000, priceDisplay: '₹8,000/-', duration: '1 Month' },
        ],
      },
      {
        id: 'pt-vjn-senior',
        title: 'SENIOR PERSONAL TRAINER',
        badge: 'Senior Coach',
        alternatePrice: 5500,
        dailyPrice: 10000,
        isPremium: true,
        pricing: [
          { planName: 'Alternate Days', price: 5500, priceDisplay: '₹5,500/-', duration: '1 Month' },
          { planName: 'Daily Personal Training', price: 10000, priceDisplay: '₹10,000/-', duration: '1 Month' },
        ],
      },
    ],
  },
};

function getDaysRemaining(expiryDate) {
  if (!expiryDate) return 0;
  const today = new Date();
  const exp = new Date(expiryDate);
  if (Number.isNaN(exp.getTime())) return 0;
  return Math.ceil((exp - today) / (1000 * 60 * 60 * 24));
}

function addMonths(dateStr, months) {
  const base = new Date(dateStr);
  const today = new Date();
  const start = !Number.isNaN(base.getTime()) && base > today ? base : today;
  start.setMonth(start.getMonth() + Number(months || 1));
  return start.toISOString().split('T')[0];
}

export default function PlansRenewalsTab({
  plans,
  setPlans,
  members,
  setMembers,
  showToast,
  isSuperAdmin = false,
  activeBranchId = 'all',
}) {
  const isBranchLocked = !isSuperAdmin || activeBranchId !== 'all';
  const defaultBranch = isBranchLocked ? activeBranchId : 'all';
  const [renewalFilter, setRenewalFilter] = useState('Expiring');
  const [planBranchFilter, setPlanBranchFilter] = useState(defaultBranch);
  const [isPlanModalOpen, setIsPlanModalOpen] = useState(false);
  const [editingPlan, setEditingPlan] = useState(null);
  const [isSavingPlan, setIsSavingPlan] = useState(false);

  useEffect(() => {
    if (isBranchLocked) {
      setPlanBranchFilter(activeBranchId);
    }
  }, [activeBranchId, isBranchLocked]);

  const currentFilter = isBranchLocked ? activeBranchId : planBranchFilter;

  const displayedPlans = plans.filter((plan) => {
    if (currentFilter === 'all') return true;
    if (currentFilter === 'branch2' || currentFilter === 'vijaynagar') {
      return plan.branchId === 'branch2' || plan.branchId === 'vijaynagar';
    }
    return plan.branchId === 'vishrambag' || !plan.branchId;
  });

  // PT Fee Structure states
  const [ptRates, setPtRates] = useState(DEFAULT_PT_RATES);
  const [isPTRatesModalOpen, setIsPTRatesModalOpen] = useState(false);
  const [ptModalBranch, setPtModalBranch] = useState('vishrambag');
  const [tempPtRates, setTempPtRates] = useState(DEFAULT_PT_RATES);
  const [isSavingPTRates, setIsSavingPTRates] = useState(false);
  const [showAddPlanForm, setShowAddPlanForm] = useState(false);
  const [newPlanData, setNewPlanData] = useState({ title: '', badge: '', alternatePrice: '', dailyPrice: '' });

  // Sync PT rates live directly from plans/vishrambag and plans/vijaynagar
  useEffect(() => {
    const unsubVb = onSnapshot(doc(db, 'plans', 'vishrambag'), (snap) => {
      if (snap.exists()) {
        const special = snap.data()?.specialPlans;
        if (Array.isArray(special)) {
          setPtRates((prev) => ({
            ...prev,
            vishrambag: { categories: special },
          }));
          setTempPtRates((prev) => ({
            ...prev,
            vishrambag: { categories: special },
          }));
        }
      }
    });

    const unsubVjn = onSnapshot(doc(db, 'plans', 'vijaynagar'), (snap) => {
      if (snap.exists()) {
        const special = snap.data()?.specialPlans;
        if (Array.isArray(special)) {
          setPtRates((prev) => ({
            ...prev,
            branch2: { categories: special },
          }));
          setTempPtRates((prev) => ({
            ...prev,
            branch2: { categories: special },
          }));
        }
      }
    });

    return () => {
      unsubVb();
      unsubVjn();
    };
  }, []);

  const openPTRatesModal = () => {
    if (!isSuperAdmin) {
      showToast?.('Access denied: Only Super Admin can modify PT fee structure.');
      return;
    }
    setTempPtRates(JSON.parse(JSON.stringify(ptRates)));
    setShowAddPlanForm(false);
    setNewPlanData({ title: '', badge: '', alternatePrice: '', dailyPrice: '' });
    setIsPTRatesModalOpen(true);
  };

  const handleTempPTChange = (branch, idx, field, value) => {
    const updated = JSON.parse(JSON.stringify(tempPtRates));
    updated[branch].categories[idx][field] = field.includes('Price') ? Number(value) : value;
    setTempPtRates(updated);
  };

  const handleTempPTDelete = (branch, idx) => {
    if (!window.confirm('Are you sure you want to delete this PT plan?')) return;
    const updated = JSON.parse(JSON.stringify(tempPtRates));
    updated[branch].categories.splice(idx, 1);
    setTempPtRates(updated);
  };

  const handleTempPTAdd = () => {
    if (!newPlanData.title.trim()) {
      showToast?.('Please enter a plan title');
      return;
    }
    const altP = Number(newPlanData.alternatePrice) || 0;
    const dayP = Number(newPlanData.dailyPrice) || 0;
    const updated = JSON.parse(JSON.stringify(tempPtRates));
    updated[ptModalBranch].categories.push({
      id: `pt-custom-${Date.now()}`,
      title: newPlanData.title.trim(),
      badge: newPlanData.badge.trim() || 'Certified Coach',
      alternatePrice: altP,
      dailyPrice: dayP,
      pricing: [
        { planName: 'Alternate Days', price: altP, priceDisplay: `₹${altP.toLocaleString('en-IN')}/-`, duration: '1 Month' },
        { planName: 'Daily Personal Training', price: dayP, priceDisplay: `₹${dayP.toLocaleString('en-IN')}/-`, duration: '1 Month' },
      ],
      isPremium: false,
    });
    setTempPtRates(updated);
    setNewPlanData({ title: '', badge: '', alternatePrice: '', dailyPrice: '' });
    setShowAddPlanForm(false);
    showToast?.('✓ Plan added to list. Click "Save" to publish live.');
  };

  const savePTRatesCloud = async () => {
    if (!isSuperAdmin) {
      showToast?.('Access denied: Only Super Admin can modify PT fee structure.');
      return;
    }
    setIsSavingPTRates(true);
    try {
      const prepared = JSON.parse(JSON.stringify(tempPtRates));
      ['vishrambag', 'branch2'].forEach((bKey) => {
        if (prepared[bKey]?.categories) {
          prepared[bKey].categories = prepared[bKey].categories.map((cat) => {
            const alt = Number(cat.alternatePrice) || 0;
            const day = Number(cat.dailyPrice) || 0;
            return {
              ...cat,
              alternatePrice: alt,
              dailyPrice: day,
              pricing: [
                { planName: 'Alternate Days', price: alt, priceDisplay: `₹${alt.toLocaleString('en-IN')}/-`, duration: '1 Month' },
                { planName: 'Daily Personal Training', price: day, priceDisplay: `₹${day.toLocaleString('en-IN')}/-`, duration: '1 Month' },
              ],
            };
          });
        }
      });

      // Save directly to plans/vishrambag and plans/vijaynagar
      if (prepared.vishrambag?.categories) {
        await setDoc(
          doc(db, 'plans', 'vishrambag'),
          {
            specialPlans: prepared.vishrambag.categories,
          },
          { merge: true }
        );
      }

      if (prepared.branch2?.categories) {
        await setDoc(
          doc(db, 'plans', 'vijaynagar'),
          {
            specialPlans: prepared.branch2.categories,
          },
          { merge: true }
        );
      }

      setPtRates(prepared);
      setIsPTRatesModalOpen(false);
      showToast?.('✓ Official PT Fee Structure saved & published live in plans collection!');
    } catch (e) {
      console.error(e);
      showToast?.('Error saving PT Fee Structure. Please retry.');
    } finally {
      setIsSavingPTRates(false);
    }
  };

  const [planForm, setPlanForm] = useState({
    branchId: 'vishrambag',
    durationLabel: '1 Month',
    name: '',
    durationMonths: 1,
    price: 5500,
    freezeDays: 0,
    badge: 'Limited Time Offer',
    featuresText: 'Full Gym Floor Access, Biometric Check-in, Locker Access',
    status: 'Active',
    isPopular: false,
  });

  const openAddPlan = () => {
    if (!isSuperAdmin) {
      if (showToast) showToast('Access denied: Only Super Admin can add fee plans.');
      return;
    }
    setEditingPlan(null);
    setPlanForm({
      branchId: currentFilter !== 'all' ? currentFilter : 'vishrambag',
      durationLabel: '2 Months',
      name: '2 Months Membership',
      durationMonths: 2,
      price: 9500,
      freezeDays: 0,
      badge: 'Limited Time Offer',
      featuresText: 'Full Gym Floor Access, Biometric Check-in, Locker & Shower Access',
      status: 'Active',
      isPopular: false,
    });
    setIsPlanModalOpen(true);
  };

  const openEditPlan = (plan) => {
    if (!isSuperAdmin) {
      if (showToast) showToast('Access denied: Only Super Admin can edit fee plans.');
      return;
    }
    setEditingPlan(plan);
    setPlanForm({
      branchId: plan.branchId || 'vishrambag',
      durationLabel:
        plan.durationLabel ||
        (plan.durationMonths === 12
          ? '1 Year'
          : `${plan.durationMonths} ${plan.durationMonths === 1 ? 'Month' : 'Months'}`),
      name: plan.name,
      durationMonths: plan.durationMonths,
      price: plan.price,
      freezeDays: plan.freezeDays || 0,
      badge: plan.badge || 'Limited Time Offer',
      featuresText: (plan.features || []).join(', '),
      status: plan.status || 'Active',
      isPopular: Boolean(plan.isPopular),
    });
    setIsPlanModalOpen(true);
  };

  const handleSavePlan = async (e) => {
    e.preventDefault();
    if (!isSuperAdmin) {
      if (showToast) showToast('Access denied: Only Super Admin can modify fee plans.');
      return;
    }
    if (isSavingPlan) return; // Prevent double submission
    setIsSavingPlan(true);

    try {
      const featuresArr = planForm.featuresText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);

      if (editingPlan) {
        const updatedPlan = {
          ...editingPlan,
          branchId: planForm.branchId || 'vishrambag',
          branchName: planForm.branchId === 'branch2' ? 'Vijaynagar Branch' : 'Vishrambag Branch',
          durationLabel: planForm.durationLabel,
          name: planForm.name || `${planForm.durationLabel} Membership`,
          durationMonths: Number(planForm.durationMonths),
          price: Number(planForm.price),
          freezeDays: Number(planForm.freezeDays),
          badge: planForm.badge,
          features: featuresArr,
          status: planForm.status,
          isPopular: planForm.isPopular,
        };

        await savePlanToFirestore(updatedPlan).catch((err) =>
          console.warn('Firestore plan update notice:', err.message)
        );

        setPlans((prev) => prev.map((p) => (p.id === editingPlan.id ? updatedPlan : p)));
        showToast(`Updated "${planForm.durationLabel}" plan (₹${Number(planForm.price).toLocaleString('en-IN')}/-)`);
      } else {
        const newPlan = {
          id: `plan-${Date.now()}`,
          branchId: planForm.branchId || 'vishrambag',
          branchName: planForm.branchId === 'branch2' ? 'Vijaynagar Branch' : 'Vishrambag Branch',
          durationLabel: planForm.durationLabel,
          name: planForm.name || `${planForm.durationLabel} Membership`,
          durationMonths: Number(planForm.durationMonths),
          price: Number(planForm.price),
          freezeDays: Number(planForm.freezeDays),
          badge: planForm.badge,
          features: featuresArr,
          status: planForm.status,
          isPopular: planForm.isPopular,
        };

        await savePlanToFirestore(newPlan).catch((err) =>
          console.warn('Firestore plan insert notice:', err.message)
        );

        setPlans((prev) => [...prev, newPlan]);
        showToast(`Added "${planForm.durationLabel}" plan (₹${Number(planForm.price).toLocaleString('en-IN')}/-)`);
      }
      setIsPlanModalOpen(false);
    } finally {
      setIsSavingPlan(false);
    }
  };

  const handleDeletePlan = async (plan) => {
    if (!isSuperAdmin) {
      if (showToast) showToast('Access denied: Only Super Admin can delete fee plans.');
      return;
    }
    if (!window.confirm(`Are you sure you want to delete "${plan.durationLabel || plan.name}" plan?`)) return;
    await deletePlanFromFirestore(plan.id, plan.branchId).catch((err) =>
      console.warn('Firestore plan delete notice:', err.message)
    );
    setPlans((prev) => prev.filter((p) => p.id !== plan.id));
    showToast(`Deleted "${plan.durationLabel || plan.name}" from Fee Structure`);
  };

  const togglePlanStatus = async (plan) => {
    if (!isSuperAdmin) {
      if (showToast) showToast('Access denied: Only Super Admin can change fee plan status.');
      return;
    }
    const next = plan.status === 'Active' ? 'Paused' : 'Active';
    const updated = { ...plan, status: next };
    await savePlanToFirestore(updated).catch((err) =>
      console.warn('Firestore plan status notice:', err.message)
    );
    setPlans((prev) => prev.map((p) => (p.id === plan.id ? updated : p)));
    showToast(`"${plan.durationLabel || plan.name}" marked as ${next}`);
  };

  const handleSendReminder = (member) => {
    const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setMembers((prev) =>
      prev.map((m) => (m.id === member.id ? { ...m, reminderSentAt: `Sent today at ${timestamp}` } : m))
    );
    showToast(`WhatsApp renewal reminder sent to ${member.name} (${member.phone})`);
  };

  const handleQuickRenew = async (member) => {
    const matchedPlan = plans.find((p) => p.id === member.planId);
    const months = matchedPlan ? matchedPlan.durationMonths : 1;
    const newExpiry = addMonths(member.expiryDate, months);
    const updatedMember = {
      ...member,
      expiryDate: newExpiry,
      status: 'Active',
      reminderSentAt: null,
    };

    await saveMemberToFirestore(updatedMember).catch((err) =>
      console.warn('Firestore renewal sync notice:', err.message)
    );

    setMembers((prev) =>
      prev.map((m) => (m.id === member.id ? updatedMember : m))
    );
    showToast(`Renewed ${member.name}'s ${member.planName} until ${newExpiry}`);
  };

  const activeMembers = members.filter((m) => m.status === 'Active');
  const renewalsList = activeMembers
    .map((m) => ({ ...m, daysLeft: getDaysRemaining(m.expiryDate) }))
    .sort((a, b) => a.daysLeft - b.daysLeft)
    .filter((m) => {
      if (renewalFilter === 'Expiring') return m.daysLeft <= 15 && m.daysLeft >= 0;
      if (renewalFilter === 'Expired') return m.daysLeft < 0;
      return true;
    });

  const expiringCount = activeMembers.filter((m) => {
    const d = getDaysRemaining(m.expiryDate);
    return d <= 15 && d >= 0;
  }).length;

  const expiredCount = activeMembers.filter((m) => getDaysRemaining(m.expiryDate) < 0).length;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>
      {/* SECTION 1: OFFICIAL MEMBERSHIP FEE STRUCTURE MANAGER (ADD / EDIT / DELETE) */}
      <div>
        <div
          className="tab-header-row"
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '14px',
            marginBottom: '18px',
          }}
        >
          <div>
            <h2
              className="tab-header-title"
              style={{ fontSize: '1.55rem', fontWeight: 900, color: '#0F172A', marginBottom: '4px' }}
            >
              Membership Fee Structure & Renewals
            </h2>
            <p style={{ fontSize: '0.88rem', color: '#64748B' }}>
              {isSuperAdmin
                ? 'Add, Edit, or Delete official membership plans (changes sync live to the website).'
                : 'Official membership fee structure (managed centrally by Super Admin).'}
            </p>
          </div>
          {isSuperAdmin && (
            <button
              onClick={openAddPlan}
              className="btn btn-primary btn-sm tab-header-btn"
              style={{ borderRadius: '10px' }}
            >
              <Plus size={16} />
              <span>Add New Plan</span>
            </button>
          )}
        </div>

        {/* Clean Fee Structure Table (Exact Standee Mirror + Edit/Delete Actions) */}
        <div
          style={{
            backgroundColor: '#FFFFFF',
            border: '1.5px solid rgba(0, 184, 74, 0.22)',
            borderRadius: '20px',
            overflow: 'hidden',
            boxShadow: '0 8px 24px rgba(15, 23, 42, 0.05)',
            marginBottom: '22px',
          }}
        >
          <div
            style={{
              background: 'linear-gradient(135deg, #00C952 0%, #008A37 100%)',
              padding: '14px 18px',
              color: '#FFFFFF',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '8px',
            }}
          >
            <div>
              <div style={{ fontSize: '1.05rem', fontWeight: 900, lineHeight: 1.3 }}>
                {isBranchLocked ? (
                  currentFilter === 'branch2' || currentFilter === 'vijaynagar'
                    ? 'Vijaynagar Branch — Fee Structure'
                    : 'Vishrambag Branch — Fee Structure'
                ) : (
                  <>
                    <span className="desktop-only-text">RESPIRE FITNESS — </span>Membership Fee Structure
                  </>
                )}
              </div>
              <div style={{ fontSize: '0.74rem', color: '#D1FAE5', fontWeight: 600, marginTop: '2px' }}>
                {isSuperAdmin
                  ? 'Live pricing table synced with your website • Edit, Delete, or Add tiers anytime'
                  : isBranchLocked
                  ? currentFilter === 'branch2' || currentFilter === 'vijaynagar'
                    ? 'Official plans for Vijaynagar Branch (Krishna Heights) • View-only mode for Branch Managers'
                    : 'Official plans for Vishrambag Branch (R City Mall) • View-only mode for Branch Managers'
                  : 'Live pricing table synced with website • View-only mode for Branch Managers'}
              </div>
            </div>
          </div>

          {/* Branch Filter Tabs for Plans (Super Admin All Branches only) */}
          {!isBranchLocked ? (
            <div
              className="plans-branch-filter-bar"
              style={{
                padding: '10px 16px',
                backgroundColor: '#F8FAFC',
                borderBottom: '1px solid #E2E8F0',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
              }}
            >
              <span
                className="plans-filter-label"
                style={{
                  fontSize: '0.74rem',
                  fontWeight: 800,
                  color: '#64748B',
                  textTransform: 'uppercase',
                  marginRight: '4px',
                  whiteSpace: 'nowrap',
                }}
              >
                Filter By Branch:
              </span>
              <div className="plans-filter-pills-group" style={{ display: 'flex', gap: '6px', flex: 1 }}>
                <button
                  onClick={() => setPlanBranchFilter('all')}
                  className="plans-filter-pill-btn"
                  style={{
                    padding: '6px 14px',
                    borderRadius: '999px',
                    border: 'none',
                    cursor: 'pointer',
                    fontSize: '0.76rem',
                    fontWeight: 800,
                    backgroundColor: planBranchFilter === 'all' ? '#0F172A' : '#E2E8F0',
                    color: planBranchFilter === 'all' ? '#FFFFFF' : '#475569',
                    textAlign: 'center',
                    transition: 'all 0.15s ease',
                  }}
                >
                  <span className="plans-filter-full-label">All Branches ({plans.length})</span>
                  <span className="plans-filter-short-label">All ({plans.length})</span>
                </button>
                <button
                  onClick={() => setPlanBranchFilter('vishrambag')}
                  className="plans-filter-pill-btn"
                  style={{
                    padding: '6px 14px',
                    borderRadius: '999px',
                    border: 'none',
                    cursor: 'pointer',
                    fontSize: '0.76rem',
                    fontWeight: 800,
                    backgroundColor: planBranchFilter === 'vishrambag' ? '#008A38' : '#E2E8F0',
                    color: planBranchFilter === 'vishrambag' ? '#FFFFFF' : '#475569',
                    textAlign: 'center',
                    transition: 'all 0.15s ease',
                  }}
                >
                  <span className="plans-filter-full-label">Vishrambag ({plans.filter((p) => p.branchId === 'vishrambag' || !p.branchId).length})</span>
                  <span className="plans-filter-short-label">Vishrambag ({plans.filter((p) => p.branchId === 'vishrambag' || !p.branchId).length})</span>
                </button>
                <button
                  onClick={() => setPlanBranchFilter('branch2')}
                  className="plans-filter-pill-btn"
                  style={{
                    padding: '6px 14px',
                    borderRadius: '999px',
                    border: 'none',
                    cursor: 'pointer',
                    fontSize: '0.76rem',
                    fontWeight: 800,
                    backgroundColor: planBranchFilter === 'branch2' ? '#172C83' : '#E2E8F0',
                    color: planBranchFilter === 'branch2' ? '#FFFFFF' : '#475569',
                    textAlign: 'center',
                    transition: 'all 0.15s ease',
                  }}
                >
                  <span className="plans-filter-full-label">Vijaynagar ({plans.filter((p) => p.branchId === 'branch2' || p.branchId === 'vijaynagar').length})</span>
                  <span className="plans-filter-short-label">Vijaynagar ({plans.filter((p) => p.branchId === 'branch2' || p.branchId === 'vijaynagar').length})</span>
                </button>
              </div>
            </div>
          ) : (
            <div
              style={{
                padding: '10px 18px',
                backgroundColor: '#F8FAFC',
                borderBottom: '1px solid #E2E8F0',
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
              }}
            >
              <span style={{ fontSize: '0.74rem', fontWeight: 800, color: '#64748B', textTransform: 'uppercase' }}>
                Active Branch:
              </span>
              <span
                style={{
                  fontSize: '0.78rem',
                  fontWeight: 800,
                  padding: '3px 10px',
                  borderRadius: '999px',
                  backgroundColor: currentFilter === 'branch2' || currentFilter === 'vijaynagar' ? '#EEF2FF' : '#ECFDF3',
                  color: currentFilter === 'branch2' || currentFilter === 'vijaynagar' ? '#172C83' : '#008A38',
                  border: currentFilter === 'branch2' || currentFilter === 'vijaynagar' ? '1px solid #C7D2FE' : '1px solid #A7F3D0',
                }}
              >
                {currentFilter === 'branch2' || currentFilter === 'vijaynagar' ? 'Vijaynagar Branch' : 'Vishrambag Branch'}
              </span>
              <span style={{ fontSize: '0.76rem', color: '#64748B' }}>
                ({displayedPlans.length} active plans)
              </span>
            </div>
          )}

          {/* Desktop Table View */}
          <div className="plans-table-desktop admin-table-container" style={{ overflowX: 'auto', WebkitOverflowScrolling: 'touch' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: '640px' }}>
              <thead>
                <tr style={{ backgroundColor: '#F4FBF7', borderBottom: '1px solid #E2E8F0', textAlign: 'left' }}>
                  <th style={{ padding: '13px 20px', fontSize: '0.75rem', fontWeight: 800, color: '#475569', textTransform: 'uppercase' }}>Branch</th>
                  <th style={{ padding: '13px 20px', fontSize: '0.75rem', fontWeight: 800, color: '#475569', textTransform: 'uppercase' }}>Duration</th>
                  <th style={{ padding: '13px 20px', fontSize: '0.75rem', fontWeight: 800, color: '#475569', textTransform: 'uppercase' }}>Plan Title</th>
                  <th style={{ padding: '13px 20px', fontSize: '0.75rem', fontWeight: 800, color: '#475569', textTransform: 'uppercase' }}>Charges (₹)</th>
                  <th style={{ padding: '13px 20px', fontSize: '0.75rem', fontWeight: 800, color: '#475569', textTransform: 'uppercase' }}>Status</th>
                  {isSuperAdmin && (
                    <th style={{ padding: '13px 20px', fontSize: '0.75rem', fontWeight: 800, color: '#475569', textTransform: 'uppercase', textAlign: 'right' }}>Actions</th>
                  )}
                </tr>
              </thead>
              <tbody>
                {displayedPlans.length === 0 ? (
                  <tr>
                    <td colSpan={isSuperAdmin ? 6 : 5} style={{ padding: '28px', textAlign: 'center', color: '#64748B' }}>
                      {isSuperAdmin ? 'No plans added yet. Click "Add New Plan" to create one.' : 'No plans registered yet for this branch.'}
                    </td>
                  </tr>
                ) : (
                  displayedPlans.map((plan) => {
                    const isVijaynagar = plan.branchId === 'branch2' || plan.branchId === 'vijaynagar';
                    const durationText =
                      plan.durationLabel ||
                      (plan.durationMonths === 12
                        ? '1 Year'
                        : plan.durationMonths < 1
                        ? '1 Day'
                        : `${plan.durationMonths} ${plan.durationMonths === 1 ? 'Month' : 'Months'}`);
                    const memberCount = members.filter((m) => m.planId === plan.id && m.status === 'Active').length;

                    return (
                      <tr key={plan.id} style={{ borderBottom: '1px solid #F1F5F9' }}>
                        <td style={{ padding: '14px 20px' }}>
                          <span
                            style={{
                              padding: '3px 9px',
                              borderRadius: '999px',
                              fontSize: '0.72rem',
                              fontWeight: 800,
                              backgroundColor: isVijaynagar ? '#EEF2FF' : '#ECFDF3',
                              color: isVijaynagar ? '#172C83' : '#008A38',
                              border: isVijaynagar ? '1px solid #C7D2FE' : '1px solid #A7F3D0',
                            }}
                          >
                            {isVijaynagar ? 'Vijaynagar' : 'Vishrambag'}
                          </span>
                        </td>
                        <td style={{ padding: '14px 20px', fontWeight: 900, fontSize: '0.96rem', color: '#0F172A' }}>
                          {durationText}
                          {plan.isPopular && (
                            <span style={{ marginLeft: '8px', padding: '2px 8px', borderRadius: '999px', backgroundColor: '#EEF2FF', color: '#172C83', fontSize: '0.68rem', fontWeight: 800 }}>
                              POPULAR
                            </span>
                          )}
                        </td>
                        <td style={{ padding: '14px 20px' }}>
                          <div style={{ fontWeight: 700, fontSize: '0.88rem', color: '#334155' }}>{plan.name}</div>
                          <div style={{ fontSize: '0.74rem', color: '#64748B' }}>{memberCount} active members</div>
                        </td>
                        <td style={{ padding: '14px 20px', fontWeight: 900, fontSize: '1.05rem', color: '#008A38' }}>
                          ₹{Number(plan.price).toLocaleString('en-IN')}/-
                        </td>
                        <td style={{ padding: '14px 20px' }}>
                          {isSuperAdmin ? (
                            <button
                              onClick={() => togglePlanStatus(plan)}
                              title="Click to toggle Active/Paused"
                              style={{
                                padding: '4px 11px',
                                borderRadius: '999px',
                                fontSize: '0.74rem',
                                fontWeight: 800,
                                backgroundColor: plan.status === 'Active' ? '#DCFCE7' : '#F1F5F9',
                                color: plan.status === 'Active' ? '#15803D' : '#64748B',
                                border: 'none',
                                cursor: 'pointer',
                              }}
                            >
                              {plan.status}
                            </button>
                          ) : (
                            <span
                              style={{
                                padding: '4px 11px',
                                borderRadius: '999px',
                                fontSize: '0.74rem',
                                fontWeight: 800,
                                backgroundColor: plan.status === 'Active' ? '#DCFCE7' : '#F1F5F9',
                                color: plan.status === 'Active' ? '#15803D' : '#64748B',
                                display: 'inline-block',
                              }}
                            >
                              {plan.status}
                            </span>
                          )}
                        </td>
                        {isSuperAdmin && (
                          <td style={{ padding: '14px 20px', textAlign: 'right' }}>
                            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                              <button
                                onClick={() => openEditPlan(plan)}
                                title="Edit Plan"
                                aria-label="Edit Plan"
                                style={{
                                  width: '32px',
                                  height: '32px',
                                  borderRadius: '8px',
                                  backgroundColor: '#ECFDF3',
                                  color: '#008A38',
                                  border: '1px solid rgba(0, 184, 74, 0.25)',
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  cursor: 'pointer',
                                  padding: 0,
                                  transition: 'all 0.15s ease',
                                }}
                                onMouseEnter={(e) => {
                                  e.currentTarget.style.backgroundColor = '#008A38';
                                  e.currentTarget.style.color = '#FFFFFF';
                                }}
                                onMouseLeave={(e) => {
                                  e.currentTarget.style.backgroundColor = '#ECFDF3';
                                  e.currentTarget.style.color = '#008A38';
                                }}
                              >
                                <Edit3 size={15} />
                              </button>
                              <button
                                onClick={() => handleDeletePlan(plan)}
                                title="Delete Plan"
                                aria-label="Delete Plan"
                                style={{
                                  width: '32px',
                                  height: '32px',
                                  borderRadius: '8px',
                                  backgroundColor: '#FEF2F2',
                                  color: '#DC2626',
                                  border: '1px solid #FECACA',
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  cursor: 'pointer',
                                  padding: 0,
                                  transition: 'all 0.15s ease',
                                }}
                                onMouseEnter={(e) => {
                                  e.currentTarget.style.backgroundColor = '#DC2626';
                                  e.currentTarget.style.color = '#FFFFFF';
                                }}
                                onMouseLeave={(e) => {
                                  e.currentTarget.style.backgroundColor = '#FEF2F2';
                                  e.currentTarget.style.color = '#DC2626';
                                }}
                              >
                                <Trash2 size={15} />
                              </button>
                            </div>
                          </td>
                        )}
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* Mobile Clean Plans List (Compact & Non-Cluttered) */}
          <div className="plans-cards-mobile">
            {displayedPlans.length === 0 ? (
              <div style={{ padding: '24px', textAlign: 'center', color: '#64748B', fontSize: '0.88rem' }}>
                {isSuperAdmin ? 'No plans added yet. Click "Add New Plan" to create one.' : 'No plans registered yet.'}
              </div>
            ) : (
              displayedPlans.map((plan) => {
                const isVijaynagar = plan.branchId === 'branch2' || plan.branchId === 'vijaynagar';
                const durationText =
                  plan.durationLabel ||
                  (plan.durationMonths === 12
                    ? '1 Year'
                    : plan.durationMonths < 1
                    ? '1 Day'
                    : `${plan.durationMonths} ${plan.durationMonths === 1 ? 'Month' : 'Months'}`);

                return (
                  <div
                    key={plan.id}
                    style={{
                      padding: '16px',
                      borderBottom: '1px solid #F1F5F9',
                      backgroundColor: '#FFFFFF',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '10px',
                    }}
                  >
                    {/* Line 1: Full Plan Name & Price (Zero Truncation!) */}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0, flexWrap: 'wrap' }}>
                        <span style={{ fontWeight: 800, fontSize: '0.98rem', color: '#0F172A', letterSpacing: '-0.01em' }}>
                          {plan.name || durationText}
                        </span>
                        {plan.isPopular && (
                          <span
                            style={{
                              padding: '2px 7px',
                              borderRadius: '999px',
                              backgroundColor: '#EEF2FF',
                              color: '#172C83',
                              fontSize: '0.64rem',
                              fontWeight: 800,
                              flexShrink: 0,
                              border: '1px solid #C7D2FE',
                            }}
                          >
                            POPULAR
                          </span>
                        )}
                      </div>
                      <div style={{ fontWeight: 900, fontSize: '1.18rem', color: '#008A38', flexShrink: 0, letterSpacing: '-0.02em' }}>
                        ₹{Number(plan.price).toLocaleString('en-IN')}/-
                      </div>
                    </div>

                    {/* Line 2: Badges on Left, Clean Action Icons on Right */}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                        <span
                          style={{
                            padding: '3px 8px',
                            borderRadius: '999px',
                            fontSize: '0.7rem',
                            fontWeight: 800,
                            backgroundColor: isVijaynagar ? '#EEF2FF' : '#ECFDF3',
                            color: isVijaynagar ? '#172C83' : '#008A38',
                            border: isVijaynagar ? '1px solid #C7D2FE' : '1px solid #A7F3D0',
                          }}
                        >
                          {isVijaynagar ? 'Vijaynagar' : 'Vishrambag'}
                        </span>
                        <span style={{ fontSize: '0.78rem', color: '#64748B', fontWeight: 600 }}>
                          {durationText}
                        </span>
                      </div>

                      {isSuperAdmin && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
                          <button
                            onClick={() => openEditPlan(plan)}
                            title="Edit Plan"
                            aria-label="Edit Plan"
                            style={{
                              width: '32px',
                              height: '32px',
                              borderRadius: '8px',
                              backgroundColor: '#ECFDF3',
                              color: '#008A38',
                              border: '1px solid rgba(0, 184, 74, 0.25)',
                              display: 'inline-flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              cursor: 'pointer',
                              padding: 0,
                            }}
                          >
                            <Edit3 size={14} />
                          </button>
                          <button
                            onClick={() => handleDeletePlan(plan)}
                            title="Delete Plan"
                            aria-label="Delete Plan"
                            style={{
                              width: '32px',
                              height: '32px',
                              borderRadius: '8px',
                              backgroundColor: '#FEF2F2',
                              color: '#DC2626',
                              border: '1px solid #FECACA',
                              display: 'inline-flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              cursor: 'pointer',
                              padding: 0,
                            }}
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Official Standee Terms Footer Inside Table Card */}
          <div style={{ backgroundColor: '#F8FCFA', borderTop: '1px solid #E2E8F0', padding: '16px 22px' }}>
            <div style={{ fontSize: '0.74rem', fontWeight: 800, color: '#008A38', textTransform: 'uppercase', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Info size={14} /> Official Fee Rules & Gym Timings
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '6px 18px', fontSize: '0.8rem', color: '#334155', fontWeight: 600 }}>
              {OFFICIAL_FEE_RULES.map((r, i) => (
                <div key={i}>* {r}</div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* SECTION 1.5: OFFICIAL BRANCH-WISE PERSONAL TRAINING (PT) CHARGES */}
      <div
        style={{
          backgroundColor: '#FFFFFF',
          border: '1.5px solid #E2E8F0',
          borderRadius: '20px',
          overflow: 'hidden',
          boxShadow: '0 8px 24px rgba(15, 23, 42, 0.05)',
        }}
      >
        <div
          style={{
            background: 'linear-gradient(135deg, #0F172A 0%, #1E293B 100%)',
            padding: '16px 22px',
            color: '#FFFFFF',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '12px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div
              style={{
                width: '36px',
                height: '36px',
                borderRadius: '8px',
                backgroundColor: 'rgba(0, 201, 82, 0.2)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#00D256',
              }}
            >
              <Dumbbell size={18} />
            </div>
            <div>
              <div style={{ fontSize: '1.05rem', fontWeight: 900 }}>
                Official Personal Training (PT) Fee Structure
              </div>
              <div style={{ fontSize: '0.76rem', color: '#94A3B8' }}>
                {currentFilter === 'vishrambag'
                  ? 'Official 1-on-1 coaching rates for Vishrambag Branch (R City Mall)'
                  : currentFilter === 'branch2' || currentFilter === 'vijaynagar'
                  ? 'Official 1-on-1 coaching rates for Vijaynagar Branch (Krishna Heights)'
                  : 'Branch-specific 1-on-1 coaching rates for Vishrambag & Vijaynagar'}
              </div>
            </div>
          </div>
        </div>

        <div
          style={{
            padding: '22px',
            display: 'grid',
            gridTemplateColumns: currentFilter === 'all' ? 'repeat(auto-fit, minmax(280px, 1fr))' : '1fr',
            gap: '20px',
          }}
        >
          {/* Vishrambag Branch Box */}
          {(currentFilter === 'all' || currentFilter === 'vishrambag') && (
            <div
              style={{
                padding: '18px 20px',
                borderRadius: '16px',
                backgroundColor: '#F4FBF7',
                border: '1.5px solid rgba(0, 184, 74, 0.25)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px' }}>
                <div style={{ fontWeight: 900, fontSize: '1.05rem', color: '#008A38' }}>
                  Vishrambag Branch (R City Mall)
                </div>
                <span style={{ fontSize: '0.72rem', fontWeight: 800, padding: '3px 8px', borderRadius: '6px', backgroundColor: '#ECFDF3', color: '#008A38' }}>
                  Phone: 7798001777
                </span>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {(ptRates.vishrambag?.categories || []).map((cat) => (
                  <div
                    key={cat.id}
                    style={{
                      padding: '12px 14px',
                      borderRadius: '12px',
                      backgroundColor: '#FFFFFF',
                      border: cat.isPremium ? '1.5px solid #00C952' : '1px solid #D1FAE5',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                      <span style={{ fontWeight: 800, fontSize: '0.9rem', color: '#0F172A' }}>{cat.title}</span>
                      <span
                        style={{
                          fontSize: '0.72rem',
                          color: '#008A38',
                          fontWeight: cat.isPremium ? 800 : 700,
                          backgroundColor: cat.isPremium ? '#ECFDF3' : 'transparent',
                          padding: cat.isPremium ? '2px 6px' : '0',
                          borderRadius: '4px',
                        }}
                      >
                        {cat.badge}
                      </span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '6px', fontSize: '0.84rem', color: '#334155', fontWeight: 600 }}>
                      <span>• Alternate Days: <strong>₹{(cat.alternatePrice || 0).toLocaleString('en-IN')}/-</strong></span>
                      <span>• Daily Training: <strong>₹{(cat.dailyPrice || 0).toLocaleString('en-IN')}/-</strong></span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Vijaynagar Branch Box */}
          {(currentFilter === 'all' || currentFilter === 'branch2' || currentFilter === 'vijaynagar') && (
            <div
              style={{
                padding: '18px 20px',
                borderRadius: '16px',
                backgroundColor: '#F5F7FD',
                border: '1.5px solid rgba(23, 44, 131, 0.22)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px' }}>
                <div style={{ fontWeight: 900, fontSize: '1.05rem', color: '#172C83' }}>
                  Vijaynagar Branch (Krishna Heights)
                </div>
                <span style={{ fontSize: '0.72rem', fontWeight: 800, padding: '3px 8px', borderRadius: '6px', backgroundColor: '#EEF2FF', color: '#172C83' }}>
                  Phone: 9172848777
                </span>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {(ptRates.branch2?.categories || []).map((cat) => (
                  <div
                    key={cat.id}
                    style={{
                      padding: '12px 14px',
                      borderRadius: '12px',
                      backgroundColor: '#FFFFFF',
                      border: cat.isPremium ? '1.5px solid #172C83' : '1px solid #E0E7FF',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                      <span style={{ fontWeight: 800, fontSize: '0.9rem', color: '#0F172A' }}>{cat.title}</span>
                      <span
                        style={{
                          fontSize: '0.72rem',
                          color: '#172C83',
                          fontWeight: cat.isPremium ? 800 : 700,
                          backgroundColor: cat.isPremium ? '#EEF2FF' : 'transparent',
                          padding: cat.isPremium ? '2px 6px' : '0',
                          borderRadius: '4px',
                        }}
                      >
                        {cat.badge}
                      </span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '6px', fontSize: '0.84rem', color: '#334155', fontWeight: 600 }}>
                      <span>• Alternate Days: <strong>₹{(cat.alternatePrice || 0).toLocaleString('en-IN')}/-</strong></span>
                      <span>• Daily Training: <strong>₹{(cat.dailyPrice || 0).toLocaleString('en-IN')}/-</strong></span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* SECTION 2: RENEWAL DATES TRACKER & EXPIRING MEMBERSHIPS */}
      <div
        className="renewals-section-card"
        style={{
          backgroundColor: '#FFFFFF',
          border: '1px solid #E2E8F0',
          borderRadius: '20px',
          padding: '24px',
          boxShadow: '0 8px 24px rgba(15, 23, 42, 0.04)',
        }}
      >
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '16px',
            marginBottom: '20px',
          }}
        >
          <div>
            <h3 style={{ fontSize: '1.22rem', fontWeight: 900, color: '#0F172A', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Calendar size={19} color="#00B84A" />
              <span>Renewal Dates & Expiring Memberships</span>
            </h3>
            <p style={{ fontSize: '0.84rem', color: '#64748B', marginTop: '2px' }}>
              Track whose membership is ending soon and send instant WhatsApp renewal reminders.
            </p>
          </div>

          <div className="renewals-filter-tabs-group" style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            {[
              { id: 'Expiring', fullLabel: `Expiring Soon (${expiringCount})`, shortLabel: `Expiring (${expiringCount})` },
              { id: 'Expired', fullLabel: `Expired (${expiredCount})`, shortLabel: `Expired (${expiredCount})` },
              { id: 'All', fullLabel: `All Active (${activeMembers.length})`, shortLabel: `Active (${activeMembers.length})` },
            ].map((tab) => {
              const active = renewalFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setRenewalFilter(tab.id)}
                  className="renewals-filter-tab-btn"
                  style={{
                    padding: '8px 14px',
                    borderRadius: '9px',
                    fontSize: '0.78rem',
                    fontWeight: 800,
                    background: active ? 'linear-gradient(135deg, #00D256 0%, #008A37 100%)' : '#F1F5F9',
                    color: active ? '#FFFFFF' : '#475569',
                    border: 'none',
                    cursor: 'pointer',
                    transition: 'all 0.15s ease',
                  }}
                >
                  <span className="renewals-filter-full-label">{tab.fullLabel}</span>
                  <span className="renewals-filter-short-label">{tab.shortLabel}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Desktop Table View */}
        <div className="renewals-table-desktop admin-table-container" style={{ overflowX: 'auto', WebkitOverflowScrolling: 'touch' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: '760px' }}>
            <thead>
              <tr style={{ backgroundColor: '#F8FAFC', borderBottom: '1px solid #E2E8F0', textAlign: 'left' }}>
                <th style={{ padding: '12px 14px', fontSize: '0.74rem', fontWeight: 800, color: '#475569', textTransform: 'uppercase' }}>Member</th>
                <th style={{ padding: '12px 14px', fontSize: '0.74rem', fontWeight: 800, color: '#475569', textTransform: 'uppercase' }}>Current Plan</th>
                <th style={{ padding: '12px 14px', fontSize: '0.74rem', fontWeight: 800, color: '#475569', textTransform: 'uppercase' }}>Renewal Date</th>
                <th style={{ padding: '12px 14px', fontSize: '0.74rem', fontWeight: 800, color: '#475569', textTransform: 'uppercase' }}>Urgency</th>
                <th style={{ padding: '12px 14px', fontSize: '0.74rem', fontWeight: 800, color: '#475569', textTransform: 'uppercase', textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {renewalsList.length === 0 ? (
                <tr>
                  <td colSpan={5} style={{ padding: '30px', textAlign: 'center', color: '#64748B', fontSize: '0.9rem' }}>
                    No memberships in this category right now.
                  </td>
                </tr>
              ) : (
                renewalsList.map((m) => {
                  const isOverdue = m.daysLeft < 0;
                  const isSoon = m.daysLeft >= 0 && m.daysLeft <= 15;

                  return (
                    <tr key={m.id} style={{ borderBottom: '1px solid #F1F5F9' }}>
                      <td style={{ padding: '14px' }}>
                        <div style={{ fontWeight: 800, fontSize: '0.9rem', color: '#0F172A' }}>{m.name}</div>
                        <div style={{ fontSize: '0.76rem', color: '#64748B' }}>{m.phone}</div>
                      </td>
                      <td style={{ padding: '14px', fontSize: '0.86rem', fontWeight: 700, color: '#334155' }}>
                        {m.planName}
                      </td>
                      <td style={{ padding: '14px', fontSize: '0.86rem', fontWeight: 800, color: '#0F172A' }}>
                        {m.expiryDate}
                      </td>
                      <td style={{ padding: '14px' }}>
                        <span
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '5px',
                            padding: '4px 10px',
                            borderRadius: '999px',
                            fontSize: '0.74rem',
                            fontWeight: 800,
                            backgroundColor: isOverdue ? '#FEE2E2' : isSoon ? '#FEF3C7' : '#DCFCE7',
                            color: isOverdue ? '#B91C1C' : isSoon ? '#B45309' : '#15803D',
                          }}
                        >
                          {(isOverdue || isSoon) && <AlertTriangle size={12} />}
                          {isOverdue
                            ? `Expired ${Math.abs(m.daysLeft)}d ago`
                            : isSoon
                            ? `Ends in ${m.daysLeft} days`
                            : `${m.daysLeft} days remaining`}
                        </span>
                      </td>
                      <td style={{ padding: '14px', textAlign: 'right' }}>
                        <div style={{ display: 'inline-flex', gap: '8px', alignItems: 'center' }}>
                          <button
                            onClick={() => handleSendReminder(m)}
                            style={{
                              padding: '7px 12px',
                              borderRadius: '8px',
                              backgroundColor: m.reminderSentAt ? '#DCFCE7' : '#EEF2FF',
                              color: m.reminderSentAt ? '#15803D' : '#172C83',
                              fontSize: '0.76rem',
                              fontWeight: 700,
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '5px',
                            }}
                          >
                            <Bell size={13} />
                            <span>{m.reminderSentAt ? 'Reminder Sent ✓' : 'Send Reminder'}</span>
                          </button>

                          <button
                            onClick={() => handleQuickRenew(m)}
                            style={{
                              padding: '7px 12px',
                              borderRadius: '8px',
                              background: 'linear-gradient(135deg, #00D256 0%, #008A37 100%)',
                              color: '#FFFFFF',
                              fontSize: '0.76rem',
                              fontWeight: 800,
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '5px',
                            }}
                          >
                            <RefreshCw size={13} />
                            <span>Renew Now</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Mobile Cards View (Zero Horizontal Scroll, Clean & Touch-Friendly) */}
        <div className="renewals-cards-mobile" style={{ border: '1px solid #E2E8F0', borderRadius: '14px', overflow: 'hidden' }}>
          {renewalsList.length === 0 ? (
            <div style={{ padding: '36px 16px', textAlign: 'center', color: '#64748B', fontSize: '0.88rem', backgroundColor: '#FFFFFF' }}>
              <Calendar size={28} color="#94A3B8" style={{ margin: '0 auto 8px auto', display: 'block' }} />
              No memberships in this category right now.
            </div>
          ) : (
            renewalsList.map((m) => {
              const isOverdue = m.daysLeft < 0;
              const isSoon = m.daysLeft >= 0 && m.daysLeft <= 15;

              return (
                <div
                  key={m.id}
                  style={{
                    padding: '14px 16px',
                    borderBottom: '1px solid #F1F5F9',
                    backgroundColor: '#FFFFFF',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '10px',
                  }}
                >
                  {/* Row 1: Member Name & Urgency Badge */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '8px' }}>
                    <div>
                      <div style={{ fontWeight: 800, fontSize: '0.96rem', color: '#0F172A' }}>{m.name}</div>
                      <div style={{ fontSize: '0.78rem', color: '#64748B', marginTop: '2px' }}>{m.phone}</div>
                    </div>
                    <span
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '4px',
                        padding: '3px 8px',
                        borderRadius: '999px',
                        fontSize: '0.7rem',
                        fontWeight: 800,
                        backgroundColor: isOverdue ? '#FEE2E2' : isSoon ? '#FEF3C7' : '#DCFCE7',
                        color: isOverdue ? '#B91C1C' : isSoon ? '#B45309' : '#15803D',
                        flexShrink: 0,
                      }}
                    >
                      {(isOverdue || isSoon) && <AlertTriangle size={11} />}
                      {isOverdue
                        ? `Expired ${Math.abs(m.daysLeft)}d ago`
                        : isSoon
                        ? `Ends in ${m.daysLeft}d`
                        : `${m.daysLeft}d left`}
                    </span>
                  </div>

                  {/* Row 2: Plan & Expiry Date */}
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      backgroundColor: '#F8FAFC',
                      padding: '8px 12px',
                      borderRadius: '8px',
                      fontSize: '0.78rem',
                    }}
                  >
                    <div>
                      <span style={{ color: '#64748B', fontWeight: 600 }}>Plan: </span>
                      <span style={{ color: '#0F172A', fontWeight: 800 }}>{m.planName}</span>
                    </div>
                    <div>
                      <span style={{ color: '#64748B', fontWeight: 600 }}>Expiry: </span>
                      <span style={{ color: '#0F172A', fontWeight: 800 }}>{m.expiryDate}</span>
                    </div>
                  </div>

                  {/* Row 3: Action Buttons */}
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginTop: '2px' }}>
                    <button
                      onClick={() => handleSendReminder(m)}
                      style={{
                        padding: '8px 10px',
                        borderRadius: '8px',
                        backgroundColor: m.reminderSentAt ? '#DCFCE7' : '#EEF2FF',
                        color: m.reminderSentAt ? '#15803D' : '#172C83',
                        fontSize: '0.74rem',
                        fontWeight: 700,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '6px',
                        border: 'none',
                        cursor: 'pointer',
                      }}
                    >
                      <Bell size={13} />
                      <span>{m.reminderSentAt ? 'Sent ✓' : 'Reminder'}</span>
                    </button>

                    <button
                      onClick={() => handleQuickRenew(m)}
                      style={{
                        padding: '8px 10px',
                        borderRadius: '8px',
                        background: 'linear-gradient(135deg, #00D256 0%, #008A37 100%)',
                        color: '#FFFFFF',
                        fontSize: '0.74rem',
                        fontWeight: 800,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '6px',
                        border: 'none',
                        cursor: 'pointer',
                      }}
                    >
                      <RefreshCw size={13} />
                      <span>Renew</span>
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Add / Edit Plan Modal */}
      {isPlanModalOpen && isSuperAdmin && (
        <div
          onClick={() => setIsPlanModalOpen(false)}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 2500,
            backgroundColor: 'rgba(15, 23, 42, 0.65)',
            backdropFilter: 'blur(6px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '16px',
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              width: '100%',
              maxWidth: '500px',
              maxHeight: '90vh',
              backgroundColor: '#FFFFFF',
              borderRadius: '20px',
              overflow: 'hidden',
              display: 'flex',
              flexDirection: 'column',
              boxShadow: '0 24px 60px rgba(0, 0, 0, 0.35)',
            }}
          >
            <div
              style={{
                padding: '18px 22px',
                borderBottom: '1px solid #E2E8F0',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                backgroundColor: '#F4FBF7',
                flexShrink: 0,
              }}
            >
              <h3 style={{ fontSize: '1.15rem', fontWeight: 900, color: '#0F172A' }}>
                {editingPlan ? 'Edit Membership Plan' : 'Add New Membership Plan'}
              </h3>
              <button onClick={() => setIsPlanModalOpen(false)} style={{ color: '#64748B' }}>
                <X size={20} />
              </button>
            </div>

            <form
              onSubmit={handleSavePlan}
              style={{ padding: '20px 22px', display: 'flex', flexDirection: 'column', gap: '14px', flex: 1, overflowY: 'auto' }}
            >
              <div>
                <label style={{ display: 'block', fontSize: '0.74rem', fontWeight: 800, color: '#475569', marginBottom: '5px' }}>
                  BRANCH *
                </label>
                <select
                  value={planForm.branchId}
                  onChange={(e) => setPlanForm({ ...planForm, branchId: e.target.value })}
                  style={{ width: '100%', padding: '10px 12px', borderRadius: '9px', border: '1.5px solid #CBD5E1', fontSize: '0.88rem', backgroundColor: '#FFFFFF' }}
                >
                  <option value="vishrambag">Respire Vishrambag Branch (7th Floor, R City Mall)</option>
                  <option value="branch2">Respire Vijaynagar Branch (3rd Floor, Krishna Heights - Since 2012)</option>
                </select>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.74rem', fontWeight: 800, color: '#475569', marginBottom: '5px' }}>
                    DURATION LABEL *
                  </label>
                  <input
                    required
                    value={planForm.durationLabel}
                    onChange={(e) => setPlanForm({ ...planForm, durationLabel: e.target.value })}
                    placeholder="e.g. 1 Day, 1 Month, 3 Months, 1 Year"
                    style={{ width: '100%', padding: '10px 12px', borderRadius: '9px', border: '1.5px solid #CBD5E1', fontSize: '0.88rem' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.74rem', fontWeight: 800, color: '#475569', marginBottom: '5px' }}>
                    CHARGES (₹) *
                  </label>
                  <input
                    type="number"
                    min="100"
                    required
                    value={planForm.price}
                    onChange={(e) => setPlanForm({ ...planForm, price: e.target.value })}
                    placeholder="2000"
                    style={{ width: '100%', padding: '10px 12px', borderRadius: '9px', border: '1.5px solid #CBD5E1', fontSize: '0.88rem' }}
                  />
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.74rem', fontWeight: 800, color: '#475569', marginBottom: '5px' }}>
                  PLAN TITLE
                </label>
                <input
                  required
                  value={planForm.name}
                  onChange={(e) => setPlanForm({ ...planForm, name: e.target.value })}
                  placeholder="e.g. 6 Months Membership"
                  style={{ width: '100%', padding: '10px 12px', borderRadius: '9px', border: '1.5px solid #CBD5E1', fontSize: '0.88rem' }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '10px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.72rem', fontWeight: 800, color: '#475569', marginBottom: '5px' }}>MONTHS</label>
                  <input
                    type="number"
                    min="1"
                    max="36"
                    required
                    value={planForm.durationMonths}
                    onChange={(e) => setPlanForm({ ...planForm, durationMonths: e.target.value })}
                    style={{ width: '100%', padding: '10px', borderRadius: '9px', border: '1.5px solid #CBD5E1', fontSize: '0.86rem' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.72rem', fontWeight: 800, color: '#475569', marginBottom: '5px' }}>FREEZE DAYS</label>
                  <input
                    type="number"
                    min="0"
                    max="90"
                    value={planForm.freezeDays}
                    onChange={(e) => setPlanForm({ ...planForm, freezeDays: e.target.value })}
                    style={{ width: '100%', padding: '10px', borderRadius: '9px', border: '1.5px solid #CBD5E1', fontSize: '0.86rem' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.72rem', fontWeight: 800, color: '#475569', marginBottom: '5px' }}>BADGE</label>
                  <input
                    value={planForm.badge}
                    onChange={(e) => setPlanForm({ ...planForm, badge: e.target.value })}
                    placeholder="Limited Time Offer"
                    style={{ width: '100%', padding: '10px', borderRadius: '9px', border: '1.5px solid #CBD5E1', fontSize: '0.84rem' }}
                  />
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.74rem', fontWeight: 800, color: '#475569', marginBottom: '5px' }}>
                  INCLUDED FEATURES (comma-separated)
                </label>
                <textarea
                  rows={3}
                  value={planForm.featuresText}
                  onChange={(e) => setPlanForm({ ...planForm, featuresText: e.target.value })}
                  style={{ width: '100%', padding: '10px 12px', borderRadius: '9px', border: '1.5px solid #CBD5E1', fontSize: '0.86rem' }}
                />
              </div>

              <label style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', fontSize: '0.84rem', fontWeight: 700, color: '#0F172A', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={planForm.isPopular}
                  onChange={(e) => setPlanForm({ ...planForm, isPopular: e.target.checked })}
                  style={{ accentColor: '#00B84A', width: '16px', height: '16px' }}
                />
                <span>Highlight as "Most Popular" green card on website</span>
              </label>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '6px' }}>
                <button type="button" onClick={() => setIsPlanModalOpen(false)} className="btn btn-secondary btn-sm">
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSavingPlan}
                  className="btn btn-primary btn-sm"
                  style={{ opacity: isSavingPlan ? 0.75 : 1 }}
                >
                  <CheckCircle2 size={15} />
                  <span>{isSavingPlan ? 'Saving...' : 'Save'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* PT FEE STRUCTURE EDIT / ADD MODAL */}
      {isPTRatesModalOpen && isSuperAdmin && (
        <div
          onClick={() => setIsPTRatesModalOpen(false)}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 2600,
            backgroundColor: 'rgba(15, 23, 42, 0.7)',
            backdropFilter: 'blur(6px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '16px',
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              width: '100%',
              maxWidth: '620px',
              maxHeight: '90vh',
              backgroundColor: '#FFFFFF',
              borderRadius: '22px',
              overflow: 'hidden',
              display: 'flex',
              flexDirection: 'column',
              boxShadow: '0 24px 60px rgba(0, 0, 0, 0.35)',
            }}
          >
            {/* Modal Header */}
            <div
              style={{
                padding: '20px 24px',
                borderBottom: '1px solid #E2E8F0',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                background: 'linear-gradient(135deg, #0F172A 0%, #1E293B 100%)',
                color: '#FFFFFF',
                flexShrink: 0,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <div
                  style={{
                    width: '36px',
                    height: '36px',
                    borderRadius: '10px',
                    backgroundColor: 'rgba(0, 210, 86, 0.2)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#00D256',
                  }}
                >
                  <Dumbbell size={18} />
                </div>
                <div>
                  <h3 style={{ fontSize: '1.15rem', fontWeight: 900, margin: 0 }}>
                    Manage PT Fee Structure
                  </h3>
                  <p style={{ fontSize: '0.74rem', color: '#94A3B8', margin: 0 }}>
                    Add, edit, or remove branch personal training plans
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsPTRatesModalOpen(false)}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#94A3B8',
                  cursor: 'pointer',
                  padding: '4px',
                }}
              >
                <X size={20} />
              </button>
            </div>

            {/* Modal Body */}
            <div style={{ padding: '20px 24px', overflowY: 'auto', flex: 1, display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {/* Branch Selector Tabs */}
              <div style={{ display: 'flex', gap: '8px', padding: '4px', backgroundColor: '#F1F5F9', borderRadius: '12px' }}>
                {[
                  { id: 'vishrambag', label: 'Vishrambag Branch' },
                  { id: 'branch2', label: 'Vijaynagar Branch' },
                ].map((b) => (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => { setPtModalBranch(b.id); setShowAddPlanForm(false); }}
                    style={{
                      flex: 1,
                      padding: '9px 14px',
                      borderRadius: '9px',
                      fontSize: '0.84rem',
                      fontWeight: 800,
                      border: 'none',
                      cursor: 'pointer',
                      background: ptModalBranch === b.id ? '#FFFFFF' : 'transparent',
                      color: ptModalBranch === b.id ? (b.id === 'vishrambag' ? '#008A38' : '#172C83') : '#64748B',
                      boxShadow: ptModalBranch === b.id ? '0 2px 8px rgba(0,0,0,0.08)' : 'none',
                      transition: 'all 0.2s',
                    }}
                  >
                    {b.label}
                  </button>
                ))}
              </div>

              {/* Plans for current selected branch */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {(tempPtRates[ptModalBranch]?.categories || []).map((cat, idx) => (
                  <div
                    key={cat.id || idx}
                    style={{
                      padding: '14px 16px',
                      borderRadius: '14px',
                      backgroundColor: '#F8FAFC',
                      border: '1.5px solid #E2E8F0',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '10px',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px' }}>
                      <span style={{ fontSize: '0.74rem', fontWeight: 900, color: '#008A38', letterSpacing: '0.04em' }}>
                        PLAN #{idx + 1}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleTempPTDelete(ptModalBranch, idx)}
                        title="Delete this plan"
                        style={{
                          width: '28px',
                          height: '28px',
                          borderRadius: '8px',
                          backgroundColor: '#FEE2E2',
                          color: '#DC2626',
                          border: 'none',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1.3fr 1fr', gap: '10px' }}>
                      <div>
                        <label style={{ display: 'block', fontSize: '0.7rem', fontWeight: 800, color: '#475569', marginBottom: '3px' }}>
                          PLAN TITLE *
                        </label>
                        <input
                          value={cat.title}
                          onChange={(e) => handleTempPTChange(ptModalBranch, idx, 'title', e.target.value)}
                          placeholder="e.g. GENERAL PERSONAL TRAINING"
                          style={{ width: '100%', padding: '8px 10px', borderRadius: '8px', border: '1.5px solid #CBD5E1', fontSize: '0.84rem' }}
                        />
                      </div>
                      <div>
                        <label style={{ display: 'block', fontSize: '0.7rem', fontWeight: 800, color: '#475569', marginBottom: '3px' }}>
                          BADGE / SUBTITLE
                        </label>
                        <input
                          value={cat.badge}
                          onChange={(e) => handleTempPTChange(ptModalBranch, idx, 'badge', e.target.value)}
                          placeholder="e.g. Certified Coach"
                          style={{ width: '100%', padding: '8px 10px', borderRadius: '8px', border: '1.5px solid #CBD5E1', fontSize: '0.84rem' }}
                        />
                      </div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                      <div>
                        <label style={{ display: 'block', fontSize: '0.7rem', fontWeight: 800, color: '#475569', marginBottom: '3px' }}>
                          ALTERNATE DAYS PRICE (₹)
                        </label>
                        <input
                          type="number"
                          value={cat.alternatePrice}
                          onChange={(e) => handleTempPTChange(ptModalBranch, idx, 'alternatePrice', e.target.value)}
                          placeholder="7000"
                          style={{ width: '100%', padding: '8px 10px', borderRadius: '8px', border: '1.5px solid #CBD5E1', fontSize: '0.84rem' }}
                        />
                      </div>
                      <div>
                        <label style={{ display: 'block', fontSize: '0.7rem', fontWeight: 800, color: '#475569', marginBottom: '3px' }}>
                          DAILY TRAINING PRICE (₹)
                        </label>
                        <input
                          type="number"
                          value={cat.dailyPrice}
                          onChange={(e) => handleTempPTChange(ptModalBranch, idx, 'dailyPrice', e.target.value)}
                          placeholder="10000"
                          style={{ width: '100%', padding: '8px 10px', borderRadius: '8px', border: '1.5px solid #CBD5E1', fontSize: '0.84rem' }}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Add New Plan Form or Button */}
              {!showAddPlanForm ? (
                <button
                  type="button"
                  onClick={() => setShowAddPlanForm(true)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '8px',
                    padding: '12px',
                    borderRadius: '12px',
                    border: '2px dashed #86EFAC',
                    backgroundColor: '#F0FDF4',
                    color: '#15803D',
                    fontWeight: 800,
                    fontSize: '0.84rem',
                    cursor: 'pointer',
                    transition: 'all 0.2s',
                  }}
                >
                  <Plus size={16} />
                  <span>+ Add New PT Plan for {ptModalBranch === 'vishrambag' ? 'Vishrambag' : 'Vijaynagar'}</span>
                </button>
              ) : (
                <div style={{ padding: '16px', borderRadius: '14px', backgroundColor: '#F0FDF4', border: '1.5px solid #86EFAC', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  <div style={{ fontWeight: 800, fontSize: '0.84rem', color: '#166534' }}>
                    ➕ Add New PT Plan
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1.3fr 1fr', gap: '10px' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.7rem', fontWeight: 800, color: '#475569', marginBottom: '3px' }}>PLAN TITLE *</label>
                      <input
                        placeholder="e.g. VIP TRANSFORMATION"
                        value={newPlanData.title}
                        onChange={(e) => setNewPlanData((p) => ({ ...p, title: e.target.value }))}
                        style={{ width: '100%', padding: '8px 10px', borderRadius: '8px', border: '1.5px solid #CBD5E1', fontSize: '0.84rem' }}
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.7rem', fontWeight: 800, color: '#475569', marginBottom: '3px' }}>BADGE / LABEL</label>
                      <input
                        placeholder="e.g. Elite Coach"
                        value={newPlanData.badge}
                        onChange={(e) => setNewPlanData((p) => ({ ...p, badge: e.target.value }))}
                        style={{ width: '100%', padding: '8px 10px', borderRadius: '8px', border: '1.5px solid #CBD5E1', fontSize: '0.84rem' }}
                      />
                    </div>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.7rem', fontWeight: 800, color: '#475569', marginBottom: '3px' }}>ALTERNATE DAYS (₹)</label>
                      <input
                        type="number"
                        placeholder="e.g. 8000"
                        value={newPlanData.alternatePrice}
                        onChange={(e) => setNewPlanData((p) => ({ ...p, alternatePrice: e.target.value }))}
                        style={{ width: '100%', padding: '8px 10px', borderRadius: '8px', border: '1.5px solid #CBD5E1', fontSize: '0.84rem' }}
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.7rem', fontWeight: 800, color: '#475569', marginBottom: '3px' }}>DAILY TRAINING (₹)</label>
                      <input
                        type="number"
                        placeholder="e.g. 12000"
                        value={newPlanData.dailyPrice}
                        onChange={(e) => setNewPlanData((p) => ({ ...p, dailyPrice: e.target.value }))}
                        style={{ width: '100%', padding: '8px 10px', borderRadius: '8px', border: '1.5px solid #CBD5E1', fontSize: '0.84rem' }}
                      />
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: '8px', marginTop: '4px' }}>
                    <button
                      type="button"
                      onClick={handleTempPTAdd}
                      style={{ padding: '8px 16px', borderRadius: '8px', backgroundColor: '#00B84A', color: '#fff', border: 'none', fontWeight: 800, fontSize: '0.82rem', cursor: 'pointer' }}
                    >
                      ✓ Add to List
                    </button>
                    <button
                      type="button"
                      onClick={() => { setShowAddPlanForm(false); setNewPlanData({ title: '', badge: '', alternatePrice: '', dailyPrice: '' }); }}
                      style={{ padding: '8px 14px', borderRadius: '8px', backgroundColor: '#E2E8F0', color: '#475569', border: 'none', fontWeight: 700, fontSize: '0.82rem', cursor: 'pointer' }}
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div
              style={{
                padding: '16px 24px',
                borderTop: '1px solid #E2E8F0',
                display: 'flex',
                justifyContent: 'flex-end',
                alignItems: 'center',
                gap: '10px',
                backgroundColor: '#F8FAFC',
                flexShrink: 0,
              }}
            >
              <button
                type="button"
                onClick={() => setIsPTRatesModalOpen(false)}
                className="btn btn-secondary btn-sm"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={savePTRatesCloud}
                disabled={isSavingPTRates}
                className="btn btn-primary btn-sm"
                style={{ opacity: isSavingPTRates ? 0.75 : 1, display: 'inline-flex', alignItems: 'center', gap: '7px' }}
              >
                <CheckCircle2 size={16} />
                <span>{isSavingPTRates ? 'Saving...' : 'Save'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
