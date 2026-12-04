import React, { useState, useEffect, useRef } from 'react';
import {
  UserPlus,
  Search,
  Edit3,
  Eye,
  UserX,
  UserCheck,
  X,
  Phone,
  Mail,
  Calendar,
  Dumbbell,
  Activity,
  Award,
  CheckCircle2,
  Trash2,
  AlertCircle,
  EyeOff,
} from 'lucide-react';
import { saveMemberToFirestore, updateMemberStatusInFirestore, deleteMemberFromFirestore, deduplicateById, syncUserMembershipStatus, syncAdminCreatedMemberUserDoc } from '../../services/firestoreService';
import { createMemberAuthAccount } from '../../services/memberAuthService';

function getDaysRemaining(expiryDate) {
  if (!expiryDate) return null;
  const today = new Date();
  const exp = new Date(expiryDate);
  if (Number.isNaN(exp.getTime())) return null;
  return Math.ceil((exp - today) / (1000 * 60 * 60 * 24));
}


export const SPECIAL_TRAINING_OPTIONS = {
  vishrambag: [
    { id: 'none', label: 'None (Regular Gym Only)', price: 0 },
    { id: 'vb-gen-alt', label: 'General PT - Alternate Days (₹7,000/mo)', price: 7000 },
    { id: 'vb-gen-daily', label: 'General PT - Daily Coaching (₹10,000/mo)', price: 10000 },
    { id: 'vb-prem-alt', label: 'Premium PT - Alternate Days (₹9,000/mo)', price: 9000 },
    { id: 'vb-prem-daily', label: 'Premium PT - Daily VIP (₹13,000/mo)', price: 13000 },
  ],
  branch2: [
    { id: 'none', label: 'None (Regular Gym Only)', price: 0 },
    { id: 'vjn-jr-alt', label: 'Junior PT - Alternate Days (₹4,500/mo)', price: 4500 },
    { id: 'vjn-jr-daily', label: 'Junior PT - Daily Sessions (₹8,000/mo)', price: 8000 },
    { id: 'vjn-sr-alt', label: 'Senior PT - Alternate Days (₹5,500/mo)', price: 5500 },
    { id: 'vjn-sr-daily', label: 'Senior PT - Daily Master (₹10,000/mo)', price: 10000 },
  ],
};

function addMonths(dateStr, months) {
  const d = new Date(dateStr);
  d.setMonth(d.getMonth() + Number(months || 1));
  return d.toISOString().split('T')[0];
}

export default function MembersTab({ members, setMembers, plans, trainers, activeBranchId = 'vishrambag', isSuperAdmin = false, showToast }) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingMember, setEditingMember] = useState(null);
  const [viewingMember, setViewingMember] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [formError, setFormError] = useState('');
  const formScrollRef = useRef(null);

  const defaultBranch = activeBranchId === 'all' ? 'vishrambag' : activeBranchId;

  const getBranchPlans = (branchId) => {
    return plans.filter((p) => {
      if (branchId === 'branch2' || branchId === 'vijaynagar') {
        return p.branchId === 'branch2' || p.branchId === 'vijaynagar';
      }
      return p.branchId === 'vishrambag' || !p.branchId;
    });
  };

  const getBranchTrainers = (branchId) => {
    return trainers.filter((t) => {
      if (!t.branchId) return true;
      if (branchId === 'branch2' || branchId === 'vijaynagar') {
        return t.branchId === 'branch2' || t.branchId === 'vijaynagar';
      }
      return t.branchId === 'vishrambag';
    });
  };

  const emptyForm = {
    branchId: defaultBranch,
    name: '',
    phone: '',
    email: '',
    password: '',
    confirmPassword: '',
    gender: 'Male',
    age: 25,
    planId: '',
    trainerId: '',
    specialTraining: 'none',
    specialTrainingLabel: '',
    joinDate: new Date().toISOString().split('T')[0],
    expiryDate: addMonths(new Date().toISOString().split('T')[0], 1),
    program: 'Beginner',
    addOns: [],
    weight: '70 kg',
    bodyFat: '18%',
    bmi: '22.5',
  };

  const [form, setForm] = useState(emptyForm);

  const availableBranchPlans = getBranchPlans(form?.branchId || defaultBranch);
  const availableBranchTrainers = getBranchTrainers(form?.branchId || defaultBranch);
  const currentBranchPT =
    (form?.branchId === 'branch2' || form?.branchId === 'vijaynagar')
      ? SPECIAL_TRAINING_OPTIONS.branch2
      : SPECIAL_TRAINING_OPTIONS.vishrambag;

  const openAddModal = () => {
    setEditingMember(null);
    setFormError('');
    setShowPassword(false);
    const targetBranch = activeBranchId === 'all' ? 'vishrambag' : activeBranchId;
    const branchPlans = getBranchPlans(targetBranch);
    const branchTrainers = getBranchTrainers(targetBranch);
    const defaultPlan = branchPlans[0] || plans[0];
    setForm({
      ...emptyForm,
      branchId: targetBranch,
      planId: defaultPlan?.id || '',
      trainerId: branchTrainers[0]?.id || '',
      specialTraining: 'none',
      specialTrainingLabel: '',
      expiryDate: addMonths(new Date().toISOString().split('T')[0], defaultPlan?.durationMonths || 1),
      joinDate: new Date().toISOString().split('T')[0],
    });
    setIsAddonDropdownOpen(false);
    setIsAddingCustom(false);
    setIsFormOpen(true);
  };

  const openEditModal = (m) => {
    setEditingMember(m);
    setFormError('');
    setShowPassword(false);
    const memberBranch = m.branchId || defaultBranch;
    const branchPlans = getBranchPlans(memberBranch);
    const matchedPlan =
      branchPlans.find((p) => p.id === m.planId || p.name === m.planName) ||
      branchPlans[0] ||
      plans[0];
    const safeJoinDate = m.joinDate || new Date().toISOString().split('T')[0];

    setForm({
      branchId: memberBranch,
      name: m.name || '',
      phone: m.phone || '',
      email: m.email || '',
      password: '',
      confirmPassword: '',
      gender: m.gender || 'Male',
      age: m.age !== undefined && m.age !== null && m.age !== '' ? m.age : 25,
      planId: m.planId || matchedPlan?.id || '',
      trainerId: m.trainerId || '',
      specialTraining: m.specialTraining || 'none',
      specialTrainingLabel: m.specialTrainingLabel || '',
      joinDate: safeJoinDate,
      expiryDate: m.expiryDate || addMonths(safeJoinDate, matchedPlan?.durationMonths || 1),
      program: m.program || 'Beginner',
      addOns: Array.isArray(m.addOns) ? m.addOns : [],
      weight: m.bodyMetrics?.weight || '',
      bodyFat: m.bodyMetrics?.bodyFat || '',
      bmi: m.bodyMetrics?.bmi || '',
    });
    setIsAddonDropdownOpen(false);
    setIsAddingCustom(false);
    setIsFormOpen(true);
  };

  const handleBranchChange = (newBranchId) => {
    const branchPlans = getBranchPlans(newBranchId);
    const branchTrainers = getBranchTrainers(newBranchId);
    const firstPlan = branchPlans[0];
    const isCurrentTrainerInBranch = branchTrainers.some((t) => t.id === form.trainerId);

    setForm((prev) => ({
      ...prev,
      branchId: newBranchId,
      planId: firstPlan ? firstPlan.id : '',
      expiryDate: firstPlan ? addMonths(prev.joinDate, firstPlan.durationMonths) : prev.expiryDate,
      trainerId: isCurrentTrainerInBranch ? prev.trainerId : (branchTrainers[0]?.id || ''),
      specialTraining: 'none',
      specialTrainingLabel: '',
      addOns: prev.addOns.filter((a) => a !== 'Personal Training'),
    }));
  };

  const handleSpecialTrainingChange = (ptId) => {
    const ptList =
      form.branchId === 'branch2' || form.branchId === 'vijaynagar'
        ? SPECIAL_TRAINING_OPTIONS.branch2
        : SPECIAL_TRAINING_OPTIONS.vishrambag;
    const selectedPT = ptList.find((pt) => pt.id === ptId);
    setForm((prev) => {
      let updatedAddons = [...prev.addOns];
      if (ptId && ptId !== 'none') {
        if (!updatedAddons.includes('Personal Training')) {
          updatedAddons.push('Personal Training');
        }
      } else {
        updatedAddons = updatedAddons.filter((a) => a !== 'Personal Training');
      }
      return {
        ...prev,
        specialTraining: ptId,
        specialTrainingLabel: selectedPT && ptId !== 'none' ? selectedPT.label : '',
        addOns: updatedAddons,
      };
    });
  };

  const handlePlanChange = (newPlanId) => {
    const selectedPlan = plans.find((p) => p.id === newPlanId);
    setForm((prev) => ({
      ...prev,
      planId: newPlanId,
      expiryDate: selectedPlan ? addMonths(prev.joinDate, selectedPlan.durationMonths) : prev.expiryDate,
    }));
  };

  const handleToggleAddon = (addon) => {
    setForm((prev) => {
      const exists = prev.addOns.includes(addon);
      return {
        ...prev,
        addOns: exists ? prev.addOns.filter((a) => a !== addon) : [...prev.addOns, addon],
      };
    });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (isSaving) return; // Prevent double click / duplicate creation

    setFormError('');

    const cleanName = (form.name || '').trim();
    const cleanPhoneInput = (form.phone || '').trim();
    const cleanEmail = (form.email || '').trim().toLowerCase();

    if (!cleanName) {
      const msg = 'Please enter the member full name.';
      setFormError(msg);
      showToast(`⚠️ ${msg}`);
      if (formScrollRef.current) formScrollRef.current.scrollTop = 0;
      return;
    }

    if (!cleanPhoneInput) {
      const msg = 'Please enter a valid mobile number.';
      setFormError(msg);
      showToast(`⚠️ ${msg}`);
      if (formScrollRef.current) formScrollRef.current.scrollTop = 0;
      return;
    }

    // Duplicate check on phone number
    const cleanPhone = cleanPhoneInput.replace(/\D/g, '');
    if (cleanPhone) {
      const duplicate = members.find(
        (m) => (!editingMember || m.id !== editingMember.id) && m.phone && m.phone.replace(/\D/g, '') === cleanPhone
      );
      if (duplicate) {
        const msg = `Member "${duplicate.name}" (${duplicate.id}) already exists with phone ${cleanPhoneInput}. Please use a different mobile number.`;
        setFormError(msg);
        showToast(`⚠️ ${msg}`);
        if (formScrollRef.current) formScrollRef.current.scrollTop = 0;
        return;
      }
    }

    // Duplicate check on email (prevents duplicate App logins)
    if (cleanEmail) {
      const duplicateEmail = members.find(
        (m) => (!editingMember || m.id !== editingMember.id) && m.email && m.email.trim().toLowerCase() === cleanEmail
      );
      if (duplicateEmail) {
        const msg = `Member "${duplicateEmail.name}" (${duplicateEmail.id}) already exists with email ${cleanEmail}. Please use a different email.`;
        setFormError(msg);
        showToast(`⚠️ ${msg}`);
        if (formScrollRef.current) formScrollRef.current.scrollTop = 0;
        return;
      }
    }

    // Validate email & password when creating a new member (needed for Mobile App login)
    if (!editingMember) {
      if (!cleanEmail || !cleanEmail.includes('@')) {
        const msg = 'Please enter a valid email address for member app login.';
        setFormError(msg);
        showToast(`⚠️ ${msg}`);
        if (formScrollRef.current) formScrollRef.current.scrollTop = 0;
        return;
      }

      const trimmedPassword = (form.password || '').trim();
      if (!trimmedPassword || trimmedPassword.length < 6) {
        const msg = 'Password must be at least 6 characters long.';
        setFormError(msg);
        showToast(`⚠️ ${msg}`);
        if (formScrollRef.current) formScrollRef.current.scrollTop = 0;
        return;
      }

      if (form.password !== form.confirmPassword) {
        const msg = 'Password and Confirm Password do not match.';
        setFormError(msg);
        showToast(`⚠️ ${msg}`);
        if (formScrollRef.current) formScrollRef.current.scrollTop = 0;
        return;
      }
    }

    setIsSaving(true);
    const selectedPlan = plans.find((p) => p.id === form.planId);

    try {
      if (editingMember) {
        const updatedMember = {
          ...editingMember,
          branchId: form.branchId || editingMember.branchId || defaultBranch,
          name: cleanName,
          phone: cleanPhoneInput,
          email: cleanEmail,
          gender: form.gender || 'Male',
          age: Number(form.age) || 25,
          planId: form.planId || selectedPlan?.id || '',
          planName: selectedPlan ? selectedPlan.name : (editingMember.planName || '1 Month Membership'),
          trainerId: form.trainerId || '',
          specialTraining: form.specialTraining || 'none',
          specialTrainingLabel: form.specialTrainingLabel || '',
          joinDate: form.joinDate || '',
          expiryDate: form.expiryDate || '',
          program: form.program || 'Beginner',
          addOns: Array.isArray(form.addOns) ? form.addOns : [],
          bodyMetrics: {
            weight: form.weight || '',
            bodyFat: form.bodyFat || '',
            bmi: form.bmi || '',
          },
        };

        await saveMemberToFirestore(updatedMember, members);

        setMembers((prev) => prev.map((m) => (m.id === editingMember.id ? updatedMember : m)));
        showToast(`Updated profile for ${cleanName}`);
      } else {
        // 1. Create Firebase Auth account using isolated secondary app (Admin session stays intact)
        const authUser = await createMemberAuthAccount(cleanEmail, form.password);

        // 2. Build Firestore member record (NEVER store plaintext password in Firestore)
        const prefix = form.branchId === 'branch2' ? 'RF-2' : 'RF-1';
        const uniqueId = `${prefix}-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).substring(2, 5).toUpperCase()}`;
        const newMember = {
          id: uniqueId,
          uid: authUser.uid,
          role: 'member',
          branchId: form.branchId || defaultBranch,
          name: cleanName,
          phone: cleanPhoneInput,
          email: cleanEmail,
          gender: form.gender,
          age: Number(form.age),
          planId: form.planId,
          planName: selectedPlan ? selectedPlan.name : '1 Month Membership',
          trainerId: form.trainerId,
          specialTraining: form.specialTraining || 'none',
          specialTrainingLabel: form.specialTrainingLabel || '',
          joinDate: form.joinDate,
          expiryDate: form.expiryDate,
          status: 'Active',
          program: form.program,
          addOns: form.addOns,
          bodyMetrics: { weight: form.weight, bodyFat: form.bodyFat, bmi: form.bmi },
          reminderSentAt: null,
        };

        await saveMemberToFirestore(newMember, members);
        await syncAdminCreatedMemberUserDoc(authUser.uid, newMember).catch((err) =>
          console.warn('User profile sync notice:', err.message)
        );

        setMembers((prev) => [newMember, ...prev.filter((m) => m.id !== newMember.id)]);
        showToast(`Registered new member ${cleanName} (${newMember.id}) — App login ready!`);
      }
      setIsFormOpen(false);
    } catch (err) {
      const errMsg = err?.message || 'Failed to save member to Firebase. Please check your connection/permissions and try again.';
      setFormError(errMsg);
      showToast(`❌ ${errMsg}`);
      if (formScrollRef.current) formScrollRef.current.scrollTop = 0;
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteMember = async (member) => {
    if (window.confirm(`Are you sure you want to permanently delete member ${member.name} (${member.id})?`)) {
      try {
        await deleteMemberFromFirestore(member.id);
        setMembers((prev) => prev.filter((m) => m.id !== member.id));
        showToast(`Deleted ${member.name} from Firebase`);
      } catch (err) {
        showToast(`Error deleting member: ${err.message}`);
      }
    }
  };

  const toggleMemberStatus = async (member) => {
    try {
      if (member.status === 'Pending') {
        const todayStr = new Date().toISOString().split('T')[0];
        const nextJoinDate = member.joinDate || todayStr;
        const nextExpiryDate = member.expiryDate || addMonths(nextJoinDate, 1);
        const nextPlanName =
          !member.planName || member.planName === 'Pending Approval'
            ? '1 Month Membership'
            : member.planName;

        const approvedMember = {
          ...member,
          status: 'Active',
          joinDate: nextJoinDate,
          expiryDate: nextExpiryDate,
          planName: nextPlanName,
        };

        await saveMemberToFirestore(approvedMember, members);
        if (member.uid) {
          await syncUserMembershipStatus(member.uid, 'active').catch((err) =>
            console.warn('User status sync notice:', err.message)
          );
        }

        setMembers((prev) =>
          prev.map((m) => (m.id === member.id ? approvedMember : m))
        );
        showToast(`Approved member ${member.name}`);
        return;
      }

      const nextStatus = member.status === 'Active' ? 'Deactivated' : 'Active';
      await updateMemberStatusInFirestore(member.id, nextStatus);
      if (member.uid) {
        await syncUserMembershipStatus(
          member.uid,
          nextStatus === 'Active' ? 'active' : 'inactive'
        ).catch((err) => console.warn('User status sync notice:', err.message));
      }
      setMembers((prev) => prev.map((m) => (m.id === member.id ? { ...m, status: nextStatus } : m)));
      showToast(`${member.name} account ${nextStatus === 'Active' ? 'reactivated' : 'deactivated'}`);
    } catch (err) {
      showToast(`❌ Failed to update member status: ${err?.message || 'Please check your connection/permissions.'}`);
    }
  };

  const getTrainerName = (trainerId) => {
    const tr = trainers.find((t) => t.id === trainerId);
    return tr ? tr.name : 'Unassigned';
  };

  const filteredMembers = members.filter((m) => {
    const q = search.toLowerCase();
    const matchesSearch =
      (m.name || '').toLowerCase().includes(q) ||
      (m.id || '').toLowerCase().includes(q) ||
      (m.phone || '').toLowerCase().includes(q) ||
      (m.planName || '').toLowerCase().includes(q);
    if (!matchesSearch) return false;

    const days = getDaysRemaining(m.expiryDate);
    if (statusFilter === 'Pending') return m.status === 'Pending';
    if (statusFilter === 'Active') return m.status === 'Active';
    if (statusFilter === 'Deactivated') return m.status === 'Deactivated';
    if (statusFilter === 'Expiring Soon') return m.status === 'Active' && days !== null && days <= 15;
    return true;
  });

  const [addonOptions, setAddonOptions] = useState([
    'Personal Training',
    'Massage',
    'Steam Bath',
    'Zumba',
    'Yoga',
  ]);
  const [newAddonName, setNewAddonName] = useState('');
  const [isAddonDropdownOpen, setIsAddonDropdownOpen] = useState(false);
  const [isAddingCustom, setIsAddingCustom] = useState(false);
  const addonDropdownRef = useRef(null);

  // Close dropdown whenever user clicks anywhere outside of it
  useEffect(() => {
    function handleClickOutside(event) {
      if (addonDropdownRef.current && !addonDropdownRef.current.contains(event.target)) {
        setIsAddonDropdownOpen(false);
        setIsAddingCustom(false);
      }
    }
    if (isAddonDropdownOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('touchstart', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('touchstart', handleClickOutside);
    };
  }, [isAddonDropdownOpen]);

  const handleAddCustomAddon = () => {
    const trimmed = newAddonName.trim();
    if (!trimmed) return;
    if (!addonOptions.includes(trimmed)) {
      setAddonOptions((prev) => [...prev, trimmed]);
    }
    if (!form.addOns.includes(trimmed)) {
      setForm((prev) => ({
        ...prev,
        addOns: [...prev.addOns, trimmed],
      }));
    }
    setNewAddonName('');
    showToast(`Added '${trimmed}' to Add-on Services`);
  };

  const handleDeleteAddonOption = (optionName, e) => {
    if (e) e.stopPropagation();
    setAddonOptions((prev) => prev.filter((o) => o !== optionName));
    if (form.addOns.includes(optionName)) {
      setForm((prev) => ({
        ...prev,
        addOns: prev.addOns.filter((a) => a !== optionName),
      }));
    }
    showToast(`Removed '${optionName}' from Services`);
  };

  return (
    <div>
      {/* Header Row */}
      <div
        className="tab-header-row"
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '16px',
          marginBottom: '22px',
        }}
      >
        <div>
          <h2
            className="tab-header-title"
            style={{ fontSize: '1.55rem', fontWeight: 900, color: '#0F172A', marginBottom: '4px' }}
          >
            Member Management
          </h2>
          <p style={{ fontSize: '0.88rem', color: '#64748B' }}>
            Add new members, edit records, view full profiles, or deactivate accounts.
          </p>
        </div>
        <button
          onClick={openAddModal}
          className="btn btn-primary btn-sm tab-header-btn"
          style={{ borderRadius: '10px' }}
        >
          <UserPlus size={16} />
          <span>Add New Member</span>
        </button>
      </div>

      {/* Search & Filter Toolbar */}
      <div
        className="admin-toolbar"
        style={{
          backgroundColor: '#FFFFFF',
          border: '1px solid #E2E8F0',
          borderRadius: '16px',
          padding: '16px',
          marginBottom: '20px',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '14px',
        }}
      >
        <div className="admin-search-wrapper" style={{ position: 'relative', flex: '1 1 260px', maxWidth: '380px' }}>
          <Search size={16} color="#94A3B8" style={{ position: 'absolute', left: '13px', top: '50%', transform: 'translateY(-50%)' }} />
          <input
            type="text"
            placeholder="Search by name, ID, phone, or plan..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{
              width: '100%',
              padding: '10px 14px 10px 38px',
              borderRadius: '10px',
              border: '1.5px solid #E2E8F0',
              fontSize: '0.88rem',
              outline: 'none',
              backgroundColor: '#F8FAFC',
              color: '#0F172A',
            }}
          />
        </div>

        <div className="admin-filter-pills" style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          {['All', 'Pending', 'Active', 'Expiring Soon', 'Deactivated'].map((tab) => {
            const active = statusFilter === tab;
            return (
              <button
                key={tab}
                onClick={() => setStatusFilter(tab)}
                className="admin-filter-pill"
                style={{
                  padding: '8px 14px',
                  borderRadius: '9px',
                  fontSize: '0.8rem',
                  fontWeight: 700,
                  background: active ? 'linear-gradient(135deg, #00D256 0%, #008A37 100%)' : '#F1F5F9',
                  color: active ? '#FFFFFF' : '#475569',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                }}
              >
                {tab}
              </button>
            );
          })}
        </div>
      </div>

      {/* Members Table */}
      <div
        style={{
          backgroundColor: '#FFFFFF',
          border: '1px solid #E2E8F0',
          borderRadius: '18px',
          overflow: 'hidden',
          boxShadow: '0 6px 20px rgba(15, 23, 42, 0.04)',
        }}
      >
        <div className="admin-table-container" style={{ overflowX: 'auto', WebkitOverflowScrolling: 'touch' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: '820px' }}>
            <thead>
              <tr style={{ backgroundColor: '#F4FBF7', borderBottom: '1px solid #E2E8F0', textAlign: 'left' }}>
                <th style={{ padding: '14px 18px', fontSize: '0.75rem', fontWeight: 800, color: '#475569', textTransform: 'uppercase' }}>Member</th>
                <th style={{ padding: '14px 18px', fontSize: '0.75rem', fontWeight: 800, color: '#475569', textTransform: 'uppercase' }}>Membership Plan</th>
                <th style={{ padding: '14px 18px', fontSize: '0.75rem', fontWeight: 800, color: '#475569', textTransform: 'uppercase' }}>Assigned Trainer</th>
                <th style={{ padding: '14px 18px', fontSize: '0.75rem', fontWeight: 800, color: '#475569', textTransform: 'uppercase' }}>Expiry Date</th>
                <th style={{ padding: '14px 18px', fontSize: '0.75rem', fontWeight: 800, color: '#475569', textTransform: 'uppercase' }}>Status</th>
                <th style={{ padding: '14px 18px', fontSize: '0.75rem', fontWeight: 800, color: '#475569', textTransform: 'uppercase', textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredMembers.length === 0 ? (
                <tr>
                  <td colSpan={6} style={{ padding: '36px', textAlign: 'center', color: '#64748B', fontSize: '0.92rem' }}>
                    No members match your filter criteria.
                  </td>
                </tr>
              ) : (
                deduplicateById(filteredMembers).map((m, idx) => {
                  const days = getDaysRemaining(m.expiryDate);
                  const isExpiring = m.status === 'Active' && days !== null && days <= 15 && days >= 0;
                  const isExpired = m.status === 'Active' && days !== null && days < 0;

                  return (
                    <tr key={`${m.id || 'mem'}-${idx}`} style={{ borderBottom: '1px solid #F1F5F9', transition: 'background 0.15s' }}>
                      <td style={{ padding: '15px 18px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                          <div
                            style={{
                              width: '38px',
                              height: '38px',
                              borderRadius: '10px',
                              background: m.status === 'Active' ? 'linear-gradient(135deg, #00D256 0%, #008A37 100%)' : '#94A3B8',
                              color: '#FFFFFF',
                              fontWeight: 900,
                              fontSize: '0.88rem',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              flexShrink: 0,
                            }}
                          >
                            {m.name.charAt(0)}
                          </div>
                          <div style={{ minWidth: 0 }}>
                            <div style={{ fontWeight: 800, fontSize: '0.92rem', color: '#0F172A', whiteSpace: 'nowrap' }}>{m.name}</div>
                            <div style={{ fontSize: '0.74rem', color: '#64748B', whiteSpace: 'nowrap' }}>
                              <span style={{ fontWeight: 600, color: '#008A38' }}>{m.id}</span> • {m.phone}
                            </div>
                          </div>
                        </div>
                      </td>

                      <td style={{ padding: '15px 18px', whiteSpace: 'nowrap' }}>
                        <div style={{ fontWeight: 700, fontSize: '0.88rem', color: '#0F172A' }}>{m.planName}</div>
                        <div style={{ fontSize: '0.74rem', color: '#008A38', fontWeight: 600 }}>{m.program} Level</div>
                        {m.specialTraining && m.specialTraining !== 'none' && (
                          <div style={{ marginTop: '5px' }}>
                            <span
                              style={{
                                display: 'inline-block',
                                padding: '2px 8px',
                                borderRadius: '6px',
                                fontSize: '0.72rem',
                                fontWeight: 800,
                                backgroundColor: '#FEF3C7',
                                color: '#92400E',
                                border: '1px solid #FDE68A',
                              }}
                            >
                              ⚡ {m.specialTrainingLabel || m.specialTraining}
                            </span>
                          </div>
                        )}
                      </td>

                      <td style={{ padding: '15px 18px', fontSize: '0.86rem', color: '#334155', fontWeight: 600, whiteSpace: 'nowrap' }}>
                        {getTrainerName(m.trainerId)}
                      </td>

                      <td style={{ padding: '15px 18px', whiteSpace: 'nowrap' }}>
                        <div style={{ fontSize: '0.86rem', fontWeight: 700, color: isExpired ? '#DC2626' : isExpiring ? '#D97706' : '#0F172A' }}>
                          {m.expiryDate || 'Not Set'}
                        </div>
                        <div style={{ fontSize: '0.74rem', color: isExpired ? '#DC2626' : isExpiring ? '#D97706' : m.status === 'Pending' ? '#B45309' : '#64748B', fontWeight: 600 }}>
                          {m.status === 'Pending'
                            ? 'Awaiting Approval'
                            : m.status === 'Deactivated'
                            ? 'Account Closed'
                            : days === null
                            ? 'No Expiry Set'
                            : isExpired
                            ? `Expired ${Math.abs(days)}d ago`
                            : `${days} days left`}
                        </div>
                      </td>

                      <td style={{ padding: '15px 18px', whiteSpace: 'nowrap' }}>
                        <span
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            padding: '4px 11px',
                            borderRadius: '999px',
                            fontSize: '0.74rem',
                            fontWeight: 800,
                            backgroundColor:
                              m.status === 'Active'
                                ? '#DCFCE7'
                                : m.status === 'Pending'
                                ? '#FEF3C7'
                                : '#FEE2E2',
                            color:
                              m.status === 'Active'
                                ? '#15803D'
                                : m.status === 'Pending'
                                ? '#B45309'
                                : '#B91C1C',
                          }}
                        >
                          {m.status}
                        </span>
                      </td>

                      <td style={{ padding: '15px 18px', textAlign: 'right', whiteSpace: 'nowrap' }}>
                        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', justifyContent: 'flex-end' }}>
                          {/* 1. View Button (Icon only) */}
                          <button
                            onClick={() => setViewingMember(m)}
                            title="View Full Profile"
                            aria-label="View Full Profile"
                            style={{
                              width: '32px',
                              height: '32px',
                              borderRadius: '8px',
                              backgroundColor: '#EEF2FF',
                              color: '#172C83',
                              border: '1px solid rgba(23, 44, 131, 0.18)',
                              display: 'inline-flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              cursor: 'pointer',
                              padding: 0,
                              transition: 'all 0.15s ease',
                            }}
                            onMouseEnter={(e) => {
                              e.currentTarget.style.backgroundColor = '#172C83';
                              e.currentTarget.style.color = '#FFFFFF';
                            }}
                            onMouseLeave={(e) => {
                              e.currentTarget.style.backgroundColor = '#EEF2FF';
                              e.currentTarget.style.color = '#172C83';
                            }}
                          >
                            <Eye size={15} />
                          </button>

                          {/* 2. Edit Button (Icon only) */}
                          <button
                            onClick={() => openEditModal(m)}
                            title="Edit Member"
                            aria-label="Edit Member"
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

                          {/* 3. Approve / Deactivate / Reactivate Button (Icon only) */}
                          <button
                            onClick={() => toggleMemberStatus(m)}
                            title={
                              m.status === 'Pending'
                                ? 'Approve Pending Member'
                                : m.status === 'Active'
                                ? 'Deactivate Account'
                                : 'Reactivate Account'
                            }
                            aria-label={
                              m.status === 'Pending'
                                ? 'Approve Pending Member'
                                : m.status === 'Active'
                                ? 'Deactivate Account'
                                : 'Reactivate Account'
                            }
                            style={{
                              width: '32px',
                              height: '32px',
                              borderRadius: '8px',
                              backgroundColor: m.status === 'Active' ? '#FFF1F2' : '#DCFCE7',
                              color: m.status === 'Active' ? '#E11D48' : '#15803D',
                              border: m.status === 'Active' ? '1px solid rgba(225, 29, 72, 0.22)' : '1px solid rgba(21, 128, 61, 0.22)',
                              display: 'inline-flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              cursor: 'pointer',
                              padding: 0,
                              transition: 'all 0.15s ease',
                            }}
                            onMouseEnter={(e) => {
                              e.currentTarget.style.backgroundColor = m.status === 'Active' ? '#E11D48' : '#15803D';
                              e.currentTarget.style.color = '#FFFFFF';
                            }}
                            onMouseLeave={(e) => {
                              e.currentTarget.style.backgroundColor = m.status === 'Active' ? '#FFF1F2' : '#DCFCE7';
                              e.currentTarget.style.color = m.status === 'Active' ? '#E11D48' : '#15803D';
                            }}
                          >
                            {m.status === 'Active' ? <UserX size={15} /> : <UserCheck size={15} />}
                          </button>

                          {/* 4. Delete Button (Icon only) */}
                          <button
                            onClick={() => handleDeleteMember(m)}
                            title="Delete Member"
                            aria-label="Delete Member"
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
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Member Modal */}
      {isFormOpen && (
        <div
          onClick={() => setIsFormOpen(false)}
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
              maxWidth: '560px',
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
                padding: '20px 24px',
                borderBottom: '1px solid #E2E8F0',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                background: 'linear-gradient(135deg, #F4FBF7 0%, #FFFFFF 100%)',
                flexShrink: 0,
              }}
            >
              <h3 style={{ fontSize: '1.2rem', fontWeight: 900, color: '#0F172A' }}>
                {editingMember ? `Edit Member (${editingMember.id})` : 'Add New Gym Member'}
              </h3>
              <button onClick={() => setIsFormOpen(false)} style={{ color: '#64748B' }}>
                <X size={20} />
              </button>
            </div>

            <form ref={formScrollRef} onSubmit={handleSave} style={{ padding: '22px 24px', display: 'flex', flexDirection: 'column', gap: '14px', flex: 1, overflowY: 'auto' }}>
              {formError && (
                <div
                  role="alert"
                  style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: '10px',
                    padding: '12px 14px',
                    borderRadius: '11px',
                    backgroundColor: '#FEF2F2',
                    border: '1.5px solid #FCA5A5',
                    color: '#991B1B',
                    fontSize: '0.84rem',
                    fontWeight: 700,
                    lineHeight: 1.4,
                  }}
                >
                  <AlertCircle size={18} color="#DC2626" style={{ flexShrink: 0, marginTop: '1px' }} />
                  <span>{formError}</span>
                </div>
              )}
              {isSuperAdmin && (
                <div>
                  <label style={{ display: 'block', fontSize: '0.74rem', fontWeight: 800, color: '#475569', marginBottom: '5px' }}>BRANCH *</label>
                  <select
                    value={form.branchId}
                    onChange={(e) => handleBranchChange(e.target.value)}
                    style={{ width: '100%', padding: '10px 12px', borderRadius: '9px', border: '1.5px solid #CBD5E1', fontSize: '0.88rem', backgroundColor: '#FFFFFF' }}
                  >
                    <option value="vishrambag">Respire Vishrambag Branch (R City Mall)</option>
                    <option value="branch2">Respire Vijaynagar Branch (Krishna Heights, Opp. KFC)</option>
                  </select>
                </div>
              )}
              <div className="admin-form-grid-2" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.74rem', fontWeight: 800, color: '#475569', marginBottom: '5px' }}>FULL NAME *</label>
                  <input
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="e.g. Rohan Patil"
                    style={{ width: '100%', padding: '10px 12px', borderRadius: '9px', border: '1.5px solid #CBD5E1', fontSize: '0.88rem' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.74rem', fontWeight: 800, color: '#475569', marginBottom: '5px' }}>MOBILE NUMBER *</label>
                  <input
                    required
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder="+91 98XXX XXXXX"
                    style={{ width: '100%', padding: '10px 12px', borderRadius: '9px', border: '1.5px solid #CBD5E1', fontSize: '0.88rem' }}
                  />
                </div>
              </div>

              <div className="admin-form-grid-3" style={{ display: 'grid', gridTemplateColumns: '1.4fr 0.8fr 0.6fr', gap: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.74rem', fontWeight: 800, color: '#475569', marginBottom: '5px' }}>
                    {editingMember ? 'EMAIL' : 'EMAIL *'}
                  </label>
                  <input
                    type="email"
                    required={!editingMember}
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="member@email.com"
                    style={{ width: '100%', padding: '10px 12px', borderRadius: '9px', border: '1.5px solid #CBD5E1', fontSize: '0.88rem' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.74rem', fontWeight: 800, color: '#475569', marginBottom: '5px' }}>GENDER</label>
                  <select
                    value={form.gender}
                    onChange={(e) => setForm({ ...form, gender: e.target.value })}
                    style={{ width: '100%', padding: '10px 10px', borderRadius: '9px', border: '1.5px solid #CBD5E1', fontSize: '0.88rem', backgroundColor: '#FFFFFF' }}
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.74rem', fontWeight: 800, color: '#475569', marginBottom: '5px' }}>AGE</label>
                  <input
                    type="number"
                    min="14"
                    max="90"
                    value={form.age}
                    onChange={(e) => setForm({ ...form, age: e.target.value })}
                    style={{ width: '100%', padding: '10px 10px', borderRadius: '9px', border: '1.5px solid #CBD5E1', fontSize: '0.88rem' }}
                  />
                </div>
              </div>

              {/* Password Fields (Only for New Member creation — Mobile App Login) */}
              {!editingMember && (
                <div className="admin-form-grid-2" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', padding: '12px', backgroundColor: '#F0FDF4', borderRadius: '12px', border: '1px solid #BBF7D0' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.72rem', fontWeight: 800, color: '#166534', marginBottom: '4px' }}>
                      PASSWORD (MIN 6 CHARS) *
                    </label>
                    <div style={{ position: 'relative' }}>
                      <input
                        type={showPassword ? 'text' : 'password'}
                        required
                        value={form.password}
                        onChange={(e) => setForm({ ...form, password: e.target.value })}
                        placeholder="Create app password"
                        style={{ width: '100%', padding: '9px 34px 9px 10px', borderRadius: '8px', border: '1.5px solid #86EFAC', fontSize: '0.84rem', boxSizing: 'border-box' }}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                        style={{ position: 'absolute', right: '8px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: '#166534', cursor: 'pointer', padding: 0 }}
                      >
                        {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                      </button>
                    </div>
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.72rem', fontWeight: 800, color: '#166534', marginBottom: '4px' }}>
                      CONFIRM PASSWORD *
                    </label>
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={form.confirmPassword}
                      onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
                      placeholder="Repeat password"
                      style={{ width: '100%', padding: '9px 10px', borderRadius: '8px', border: '1.5px solid #86EFAC', fontSize: '0.84rem', boxSizing: 'border-box' }}
                    />
                  </div>
                </div>
              )}

              <div className="admin-form-grid-2" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.74rem', fontWeight: 800, color: '#475569', marginBottom: '5px' }}>
                    MEMBERSHIP PLAN ({form.branchId === 'branch2' ? 'Vijaynagar' : 'Vishrambag'}) *
                  </label>
                  <select
                    value={form.planId}
                    onChange={(e) => handlePlanChange(e.target.value)}
                    style={{ width: '100%', padding: '10px 12px', borderRadius: '9px', border: '1.5px solid #CBD5E1', fontSize: '0.88rem', backgroundColor: '#FFFFFF' }}
                  >
                    {availableBranchPlans.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} ({p.durationMonths}M - ₹{p.price})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.74rem', fontWeight: 800, color: '#475569', marginBottom: '5px' }}>
                    ASSIGN TRAINER ({form.branchId === 'branch2' ? 'Vijaynagar' : 'Vishrambag'})
                  </label>
                  <select
                    value={form.trainerId}
                    onChange={(e) => setForm({ ...form, trainerId: e.target.value })}
                    style={{ width: '100%', padding: '10px 12px', borderRadius: '9px', border: '1.5px solid #CBD5E1', fontSize: '0.88rem', backgroundColor: '#FFFFFF' }}
                  >
                    <option value="">Unassigned</option>
                    {availableBranchTrainers.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.name} ({t.specialty})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="admin-form-grid-3" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.74rem', fontWeight: 800, color: '#475569', marginBottom: '5px' }}>JOIN DATE</label>
                  <input
                    type="date"
                    value={form.joinDate}
                    onChange={(e) => {
                      const newJoinDate = e.target.value;
                      const selectedPlan = plans.find((p) => p.id === form.planId);
                      setForm({
                        ...form,
                        joinDate: newJoinDate,
                        expiryDate: selectedPlan
                          ? addMonths(newJoinDate, selectedPlan.durationMonths)
                          : form.expiryDate,
                      });
                    }}
                    style={{ width: '100%', padding: '9px 10px', borderRadius: '9px', border: '1.5px solid #CBD5E1', fontSize: '0.84rem' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.74rem', fontWeight: 800, color: '#475569', marginBottom: '5px' }}>EXPIRY DATE</label>
                  <input
                    type="date"
                    value={form.expiryDate}
                    onChange={(e) => setForm({ ...form, expiryDate: e.target.value })}
                    style={{ width: '100%', padding: '9px 10px', borderRadius: '9px', border: '1.5px solid #CBD5E1', fontSize: '0.84rem' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.74rem', fontWeight: 800, color: '#475569', marginBottom: '5px' }}>PROGRAM LEVEL</label>
                  <select
                    value={form.program}
                    onChange={(e) => setForm({ ...form, program: e.target.value })}
                    style={{ width: '100%', padding: '9px 10px', borderRadius: '9px', border: '1.5px solid #CBD5E1', fontSize: '0.84rem', backgroundColor: '#FFFFFF' }}
                  >
                    <option value="Beginner">Beginner</option>
                    <option value="Intermediate">Intermediate</option>
                    <option value="Advanced">Advanced</option>
                  </select>
                </div>
              </div>

              {/* SIDE-BY-SIDE 1fr 1fr: EXACT SAME EQUAL WIDTH & HEIGHT (minWidth: 0) */}
              <div className="admin-form-grid-2" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', alignItems: 'start' }}>
                {/* 1. Add-on Services (Left) */}
                <div ref={addonDropdownRef} style={{ position: 'relative', minWidth: 0 }}>
                  <label
                    style={{
                      display: 'block',
                      fontSize: '0.74rem',
                      fontWeight: 800,
                      color: '#475569',
                      marginBottom: '6px',
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                    }}
                  >
                    ADD-ON SERVICES
                  </label>

                  {/* Dropdown Header Trigger */}
                  <button
                    type="button"
                    onClick={() => setIsAddonDropdownOpen(!isAddonDropdownOpen)}
                    style={{
                      width: '100%',
                      height: '42px',
                      padding: '0 12px',
                      borderRadius: '9px',
                      border: '1.5px solid #CBD5E1',
                      fontSize: '0.86rem',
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
                    <span style={{ fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      -- Select Add-on Service --
                    </span>
                    <span style={{ fontSize: '0.68rem', color: '#64748B', marginLeft: '6px', flexShrink: 0 }}>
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
                        boxShadow: '0 8px 24px rgba(0, 0, 0, 0.12)',
                        maxHeight: '220px',
                        overflowY: 'auto',
                      }}
                    >
                      {addonOptions.map((ao) => {
                        const isEnrolled = form.addOns.includes(ao);
                        return (
                          <div
                            key={ao}
                            onClick={() => {
                              handleToggleAddon(ao);
                              setIsAddonDropdownOpen(false);
                            }}
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              padding: '8px 12px',
                              borderBottom: '1px solid #F1F5F9',
                              cursor: 'pointer',
                              backgroundColor: isEnrolled ? '#F8FAFC' : '#FFFFFF',
                              color: '#0F172A',
                              fontWeight: isEnrolled ? 700 : 500,
                              fontSize: '0.84rem',
                              transition: 'background 0.12s ease',
                            }}
                            onMouseEnter={(e) => {
                              e.currentTarget.style.backgroundColor = '#F1F5F9';
                            }}
                            onMouseLeave={(e) => {
                              e.currentTarget.style.backgroundColor = isEnrolled ? '#F8FAFC' : '#FFFFFF';
                            }}
                          >
                            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                              <span style={{ color: '#0F172A', fontWeight: 800, width: '12px', fontSize: '0.82rem' }}>
                                {isEnrolled ? '✓' : '+'}
                              </span>
                              <span>{ao}</span>
                            </div>

                            <button
                              type="button"
                              onClick={(e) => handleDeleteAddonOption(ao, e)}
                              title={`Remove ${ao} from list`}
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

                  {/* Show Enrolled Services Badges */}
                  {form.addOns && form.addOns.length > 0 && (
                    <div style={{ marginTop: '8px', display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                      {form.addOns.map((ao) => (
                        <span
                          key={ao}
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '6px',
                            padding: '4px 10px',
                            borderRadius: '6px',
                            backgroundColor: '#FFFFFF',
                            color: '#0F172A',
                            fontSize: '0.78rem',
                            fontWeight: 700,
                            border: '1.5px solid #CBD5E1',
                          }}
                        >
                          <span>✓ {ao}</span>
                          <button
                            type="button"
                            onClick={() => handleToggleAddon(ao)}
                            title="Remove service"
                            style={{
                              background: 'none',
                              border: 'none',
                              color: '#64748B',
                              cursor: 'pointer',
                              fontWeight: 800,
                              fontSize: '0.84rem',
                              padding: '0 2px',
                              lineHeight: 1,
                            }}
                          >
                            ✕
                          </button>
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {/* 2. Special Training / Personal Training (PT) Selection (Right) */}
                <div style={{ minWidth: 0 }}>
                  <label
                    style={{
                      display: 'block',
                      fontSize: '0.74rem',
                      fontWeight: 800,
                      color: '#475569',
                      marginBottom: '6px',
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                    }}
                  >
                    SPECIAL TRAINING (PT)
                  </label>
                  <select
                    value={form.specialTraining || 'none'}
                    onChange={(e) => handleSpecialTrainingChange(e.target.value)}
                    style={{
                      width: '100%',
                      height: '42px',
                      padding: '0 12px',
                      borderRadius: '9px',
                      border: '1.5px solid #CBD5E1',
                      fontSize: '0.86rem',
                      backgroundColor: '#FFFFFF',
                      fontWeight: 500,
                      color: '#0F172A',
                      boxSizing: 'border-box',
                    }}
                  >
                    {currentBranchPT.map((pt) => (
                      <option key={pt.id} value={pt.id}>
                        {pt.label}
                      </option>
                    ))}
                  </select>
                  {form.specialTraining && form.specialTraining !== 'none' && (
                    <p style={{ margin: '6px 0 0', fontSize: '0.74rem', color: '#008A38', fontWeight: 600 }}>
                      ✓ {form.specialTrainingLabel}
                    </p>
                  )}
                </div>
              </div>

                {form.addOns.includes('Personal Training') && (
                  <div
                    style={{
                      marginTop: '10px',
                      padding: '10px 12px',
                      borderRadius: '10px',
                      backgroundColor: form.branchId === 'branch2' ? '#EEF2FF' : '#ECFDF3',
                      border:
                        form.branchId === 'branch2'
                          ? '1px solid #C7D2FE'
                          : '1px solid #A7F3D0',
                      fontSize: '0.78rem',
                      color: form.branchId === 'branch2' ? '#1E1B4B' : '#065F46',
                    }}
                  >
                    <div style={{ fontWeight: 800, marginBottom: '4px' }}>
                      Official Personal Training (PT) Charges for{' '}
                      {form.branchId === 'branch2' ? 'Vijaynagar Branch' : 'Vishrambag Branch'}:
                    </div>
                    {form.branchId === 'branch2' ? (
                      <div style={{ lineHeight: 1.5 }}>
                        • <strong>Junior Personal Trainer:</strong> Alternate: ₹4,500/- | Daily: ₹8,000/-<br />
                        • <strong>Senior Personal Trainer:</strong> Alternate: ₹5,500/- | Daily: ₹10,000/-
                      </div>
                    ) : (
                      <div style={{ lineHeight: 1.5 }}>
                        • <strong>General Personal Training:</strong> Alternate: ₹7,000/- | Daily: ₹10,000/-<br />
                        • <strong>Premium Personal Training:</strong> Alternate: ₹9,000/- | Daily: ₹13,000/-
                      </div>
                    )}
                  </div>
                )}

              {/* Body Metrics */}
              <div className="admin-form-grid-3" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.72rem', fontWeight: 800, color: '#475569', marginBottom: '4px' }}>WEIGHT</label>
                  <input
                    value={form.weight}
                    onChange={(e) => setForm({ ...form, weight: e.target.value })}
                    placeholder="72 kg"
                    style={{ width: '100%', padding: '9px 10px', borderRadius: '9px', border: '1.5px solid #CBD5E1', fontSize: '0.84rem' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.72rem', fontWeight: 800, color: '#475569', marginBottom: '4px' }}>BODY FAT %</label>
                  <input
                    value={form.bodyFat}
                    onChange={(e) => setForm({ ...form, bodyFat: e.target.value })}
                    placeholder="18.2%"
                    style={{ width: '100%', padding: '9px 10px', borderRadius: '9px', border: '1.5px solid #CBD5E1', fontSize: '0.84rem' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.72rem', fontWeight: 800, color: '#475569', marginBottom: '4px' }}>BMI</label>
                  <input
                    value={form.bmi}
                    onChange={(e) => setForm({ ...form, bmi: e.target.value })}
                    placeholder="22.4"
                    style={{ width: '100%', padding: '9px 10px', borderRadius: '9px', border: '1.5px solid #CBD5E1', fontSize: '0.84rem' }}
                  />
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '8px' }}>
                <button type="button" onClick={() => setIsFormOpen(false)} className="btn btn-secondary btn-sm">
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="btn btn-primary btn-sm"
                  style={{ opacity: isSaving ? 0.7 : 1, cursor: isSaving ? 'not-allowed' : 'pointer' }}
                >
                  <CheckCircle2 size={15} />
                  <span>{isSaving ? 'Saving...' : 'Save'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View Full Member Profile Modal */}
      {viewingMember && (
        <div
          onClick={() => setViewingMember(null)}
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
              borderRadius: '22px',
              overflow: 'hidden',
              display: 'flex',
              flexDirection: 'column',
              boxShadow: '0 24px 60px rgba(0, 0, 0, 0.35)',
            }}
          >
            <div
              style={{
                background: 'linear-gradient(135deg, #00C952 0%, #008A37 65%, #055E29 100%)',
                padding: '22px 24px',
                color: '#FFFFFF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexShrink: 0,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                <div
                  style={{
                    width: '52px',
                    height: '52px',
                    borderRadius: '14px',
                    backgroundColor: 'rgba(255,255,255,0.2)',
                    fontSize: '1.4rem',
                    fontWeight: 900,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  {viewingMember.name.charAt(0)}
                </div>
                <div>
                  <div style={{ fontSize: '1.25rem', fontWeight: 900 }}>{viewingMember.name}</div>
                  <div style={{ fontSize: '0.8rem', color: '#D1FAE5', fontWeight: 600 }}>
                    {viewingMember.id} • {viewingMember.gender}, {viewingMember.age} yrs • {viewingMember.status}
                  </div>
                </div>
              </div>
              <button onClick={() => setViewingMember(null)} style={{ color: '#FFFFFF' }}>
                <X size={20} />
              </button>
            </div>

            <div style={{ padding: '22px 24px', display: 'flex', flexDirection: 'column', gap: '16px', flex: 1, overflowY: 'auto' }}>
              <div className="admin-form-grid-2" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div style={{ backgroundColor: '#F8FAFC', padding: '12px 14px', borderRadius: '12px', border: '1px solid #E2E8F0' }}>
                  <div style={{ fontSize: '0.7rem', fontWeight: 800, color: '#64748B', textTransform: 'uppercase', display: 'flex', alignItems: 'center', gap: '5px' }}>
                    <Phone size={12} color="#00B84A" /> Phone
                  </div>
                  <div style={{ fontSize: '0.9rem', fontWeight: 700, color: '#0F172A', marginTop: '3px' }}>{viewingMember.phone}</div>
                </div>
                <div style={{ backgroundColor: '#F8FAFC', padding: '12px 14px', borderRadius: '12px', border: '1px solid #E2E8F0' }}>
                  <div style={{ fontSize: '0.7rem', fontWeight: 800, color: '#64748B', textTransform: 'uppercase', display: 'flex', alignItems: 'center', gap: '5px' }}>
                    <Mail size={12} color="#00B84A" /> Email
                  </div>
                  <div style={{ fontSize: '0.88rem', fontWeight: 700, color: '#0F172A', marginTop: '3px', wordBreak: 'break-all' }}>{viewingMember.email || '—'}</div>
                </div>
              </div>

              <div style={{ backgroundColor: '#F4FBF7', padding: '14px 16px', borderRadius: '14px', border: '1px solid rgba(0,184,74,0.22)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                  <span style={{ fontSize: '0.74rem', fontWeight: 800, color: '#008A38', textTransform: 'uppercase', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <Award size={14} /> Active Plan
                  </span>
                  <span style={{ fontSize: '0.76rem', fontWeight: 800, color: '#172C83' }}>{viewingMember.program} Tier</span>
                </div>
                <div style={{ fontSize: '1.08rem', fontWeight: 900, color: '#0F172A', marginBottom: '6px' }}>{viewingMember.planName}</div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', color: '#475569' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}><Calendar size={13} /> Joined: {viewingMember.joinDate}</span>
                  <span style={{ fontWeight: 700, color: '#0F172A' }}>Expires: {viewingMember.expiryDate}</span>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 14px', borderRadius: '12px', backgroundColor: '#EEF2FF' }}>
                <span style={{ fontSize: '0.82rem', fontWeight: 700, color: '#172C83', display: 'inline-flex', alignItems: 'center', gap: '7px' }}>
                  <Dumbbell size={15} /> Assigned Trainer
                </span>
                <span style={{ fontSize: '0.9rem', fontWeight: 800, color: '#0F172A' }}>{getTrainerName(viewingMember.trainerId)}</span>
              </div>

              {viewingMember.specialTraining && viewingMember.specialTraining !== 'none' && (
                <div style={{ backgroundColor: '#FEF3C7', padding: '12px 14px', borderRadius: '12px', border: '1px solid #FDE68A' }}>
                  <div style={{ fontSize: '0.7rem', fontWeight: 800, color: '#B45309', textTransform: 'uppercase', marginBottom: '3px' }}>
                    ⚡ Special Training (Personal Training)
                  </div>
                  <div style={{ fontSize: '0.92rem', fontWeight: 900, color: '#78350F' }}>
                    {viewingMember.specialTrainingLabel || viewingMember.specialTraining}
                  </div>
                </div>
              )}

              <div>
                <div style={{ fontSize: '0.74rem', fontWeight: 800, color: '#64748B', textTransform: 'uppercase', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Activity size={13} color="#00B84A" /> Body Composition Metrics
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px' }}>
                  <div style={{ textAlign: 'center', padding: '10px', borderRadius: '10px', backgroundColor: '#F8FAFC', border: '1px solid #E2E8F0' }}>
                    <div style={{ fontSize: '0.7rem', color: '#64748B', fontWeight: 700 }}>WEIGHT</div>
                    <div style={{ fontSize: '1rem', fontWeight: 900, color: '#0F172A' }}>{viewingMember.bodyMetrics?.weight || '—'}</div>
                  </div>
                  <div style={{ textAlign: 'center', padding: '10px', borderRadius: '10px', backgroundColor: '#F8FAFC', border: '1px solid #E2E8F0' }}>
                    <div style={{ fontSize: '0.7rem', color: '#64748B', fontWeight: 700 }}>BODY FAT</div>
                    <div style={{ fontSize: '1rem', fontWeight: 900, color: '#008A38' }}>{viewingMember.bodyMetrics?.bodyFat || '—'}</div>
                  </div>
                  <div style={{ textAlign: 'center', padding: '10px', borderRadius: '10px', backgroundColor: '#F8FAFC', border: '1px solid #E2E8F0' }}>
                    <div style={{ fontSize: '0.7rem', color: '#64748B', fontWeight: 700 }}>BMI</div>
                    <div style={{ fontSize: '1rem', fontWeight: 900, color: '#172C83' }}>{viewingMember.bodyMetrics?.bmi || '—'}</div>
                  </div>
                </div>
              </div>

              {viewingMember.addOns && viewingMember.addOns.length > 0 && (
                <div>
                  <div style={{ fontSize: '0.74rem', fontWeight: 800, color: '#64748B', textTransform: 'uppercase', marginBottom: '6px' }}>
                    Enrolled Add-on Services
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                    {viewingMember.addOns.map((ao, idx) => (
                      <span key={idx} style={{ padding: '4px 10px', borderRadius: '999px', backgroundColor: '#ECFDF3', color: '#008A38', fontSize: '0.76rem', fontWeight: 700 }}>
                        {ao}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <button onClick={() => setViewingMember(null)} className="btn btn-primary btn-sm" style={{ width: '100%' }}>
                Close Profile
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
