import React, { useState } from 'react';
import {
  MessageSquare,
  Phone,
  Mail,
  MapPin,
  Calendar,
  CheckCircle2,
  Clock,
  ExternalLink,
  Search,
  Filter,
} from 'lucide-react';
import { updateInquiryStatusInFirestore, updateAddonRequestStatusInFirestore } from '../../services/firestoreService';

export default function InquiriesTab({ inquiries = [], setInquiries, addonRequests = [], setAddonRequests, activeBranchId = 'all', showToast }) {
  const [filterStatus, setFilterStatus] = useState('All');
  const [search, setSearch] = useState('');

  const handleAddonBookingDecision = async (req, newStatus) => {
    try {
      await updateAddonRequestStatusInFirestore(req.id, newStatus);
      if (setAddonRequests) {
        setAddonRequests((prev) =>
          prev.map((item) => (item.id === req.id ? { ...item, status: newStatus } : item))
        );
      }
      showToast?.(`${req.serviceName} booking for ${req.memberName} marked "${newStatus}"`);
    } catch (err) {
      console.warn('Addon booking update notice:', err.message);
      showToast?.(`Could not update booking: ${err.message}`);
    }
  };

  const filtered = inquiries
    .filter((inq) => {
      if (activeBranchId !== 'all') {
        const branchMatch =
          activeBranchId === 'vishrambag'
            ? inq.branch?.toLowerCase().includes('vishrambag')
            : inq.branch?.toLowerCase().includes('vijaynagar');
        if (!branchMatch) return false;
      }
      if (filterStatus !== 'All' && inq.status !== filterStatus) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        return (
          inq.name?.toLowerCase().includes(q) ||
          inq.phone?.toLowerCase().includes(q) ||
          inq.service?.toLowerCase().includes(q)
        );
      }
      return true;
    });

  const handleStatusChange = async (inquiryId, newStatus) => {
    try {
      await updateInquiryStatusInFirestore(inquiryId, newStatus);
      if (setInquiries) {
        setInquiries((prev) =>
          prev.map((item) => (item.id === inquiryId ? { ...item, status: newStatus } : item))
        );
      }
      showToast(`Updated inquiry status to "${newStatus}"`);
    } catch (err) {
      console.warn('Status update notice:', err.message);
    }
  };

  const openWhatsApp = (inquiry) => {
    const cleanPhone = (inquiry.phone || '').replace(/\D/g, '');
    const text = encodeURIComponent(
      `Hello ${inquiry.name},\nThank you for reaching out to Respire Fitness (A Mahabal Group Venture) regarding ${inquiry.service || 'Gym Membership'} at our ${inquiry.branch || 'Sangli branch'}. When would be a good time for your orientation?`
    );
    window.open(`https://wa.me/91${cleanPhone}?text=${text}`, '_blank');
  };

  return (
    <div>
      {/* App Add-on Service Booking Requests (from Android App) */}
      {addonRequests.length > 0 && (
        <div style={{ marginBottom: '30px' }}>
          <div style={{ marginBottom: '14px' }}>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 900, color: '#0F172A', marginBottom: '4px' }}>
              App Add-on Service Booking Requests
            </h3>
            <p style={{ color: '#64748B', fontSize: '0.86rem' }}>
              Approve or reject slot requests submitted by members from the Respire Android app.
            </p>
          </div>
          <div className="inquiries-cards-grid">
            {addonRequests.map((req) => {
              const isPending = (req.status || 'Pending') === 'Pending';
              const isApproved = req.status === 'Approved';
              return (
                <div
                  key={req.id}
                  style={{
                    backgroundColor: '#FFFFFF',
                    borderRadius: '16px',
                    border: isPending ? '1.5px solid #F59E0B' : '1px solid #E2E8F0',
                    boxShadow: '0 4px 14px rgba(15, 23, 42, 0.04)',
                    padding: '18px 20px',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    gap: '12px',
                  }}
                >
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' }}>
                      <span
                        style={{
                          fontSize: '0.72rem',
                          fontWeight: 800,
                          padding: '4px 10px',
                          borderRadius: '999px',
                          backgroundColor: isApproved ? '#DCFCE7' : isPending ? '#FEF3C7' : '#FEE2E2',
                          color: isApproved ? '#15803D' : isPending ? '#B45309' : '#B91C1C',
                          textTransform: 'uppercase',
                        }}
                      >
                        {req.status || 'Pending'}
                      </span>
                      <span style={{ fontSize: '0.74rem', color: '#64748B', fontWeight: 600 }}>
                        {req.preferredTime || 'Flexible Slot'}
                      </span>
                    </div>
                    <div style={{ fontSize: '1.05rem', fontWeight: 800, color: '#0F172A' }}>
                      {req.serviceName || 'Add-on Service'}
                    </div>
                    <div style={{ fontSize: '0.84rem', color: '#334155', fontWeight: 600, marginTop: '4px' }}>
                      {req.memberName || 'Gym Member'} {req.memberPhone ? `• ${req.memberPhone}` : ''}
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: '8px', paddingTop: '10px', borderTop: '1px solid #F1F5F9' }}>
                    <button
                      onClick={() => handleAddonBookingDecision(req, 'Approved')}
                      disabled={isApproved}
                      style={{
                        flex: 1,
                        padding: '8px 10px',
                        borderRadius: '8px',
                        backgroundColor: isApproved ? '#DCFCE7' : '#008A38',
                        color: isApproved ? '#15803D' : '#FFFFFF',
                        border: 'none',
                        fontSize: '0.8rem',
                        fontWeight: 800,
                        cursor: isApproved ? 'default' : 'pointer',
                      }}
                    >
                      Approve
                    </button>
                    <button
                      onClick={() => handleAddonBookingDecision(req, 'Rejected')}
                      disabled={req.status === 'Rejected'}
                      style={{
                        flex: 1,
                        padding: '8px 10px',
                        borderRadius: '8px',
                        backgroundColor: '#FEF2F2',
                        color: '#DC2626',
                        border: '1px solid #FECACA',
                        fontSize: '0.8rem',
                        fontWeight: 800,
                        cursor: req.status === 'Rejected' ? 'default' : 'pointer',
                      }}
                    >
                      Reject
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Header */}
      <div
        className="tab-header-row"
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '16px',
          marginBottom: '24px',
        }}
      >
        <div>
          <h2 className="tab-header-title" style={{ fontSize: '1.6rem', fontWeight: 900, color: '#0F172A', marginBottom: '4px' }}>
            Website Inquiries & Leads
          </h2>
          <p style={{ color: '#64748B', fontSize: '0.9rem' }}>
            Real-time prospective member inquiries submitted through the website contact form via Firestore.
          </p>
        </div>

        {/* Filter Pills */}
        <div className="admin-filter-pills" style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          {['All', 'New', 'Contacted', 'Converted'].map((status) => (
            <button
              key={status}
              onClick={() => setFilterStatus(status)}
              className="admin-filter-pill"
              style={{
                padding: '7px 14px',
                borderRadius: '8px',
                fontSize: '0.8rem',
                fontWeight: 700,
                border: '1px solid',
                borderColor: filterStatus === status ? '#008A38' : '#CBD5E1',
                backgroundColor: filterStatus === status ? '#ECFDF3' : '#FFFFFF',
                color: filterStatus === status ? '#008A38' : '#475569',
                cursor: 'pointer',
              }}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      {/* Search Input */}
      <div className="admin-search-wrapper" style={{ marginBottom: '20px', maxWidth: '420px', width: '100%' }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            backgroundColor: '#FFFFFF',
            border: '1px solid #CBD5E1',
            borderRadius: '12px',
            padding: '0 14px',
            width: '100%',
          }}
        >
          <Search size={16} color="#94A3B8" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search inquiries by name, phone, service..."
            style={{
              width: '100%',
              border: 'none',
              outline: 'none',
              padding: '10px',
              fontSize: '0.88rem',
            }}
          />
        </div>
      </div>

      {/* Inquiries Cards or Empty State */}
      {filtered.length === 0 ? (
        <div
          style={{
            backgroundColor: '#FFFFFF',
            borderRadius: '16px',
            padding: '48px 20px',
            textAlign: 'center',
            border: '1px solid #E2E8F0',
          }}
        >
          <div
            style={{
              width: '54px',
              height: '54px',
              borderRadius: '50%',
              backgroundColor: 'rgba(0, 184, 74, 0.1)',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#008A38',
              marginBottom: '14px',
            }}
          >
            <MessageSquare size={24} />
          </div>
          <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: '#0F172A', marginBottom: '6px' }}>
            No Inquiries Found
          </h3>
          <p style={{ color: '#64748B', fontSize: '0.88rem', maxWidth: '380px', margin: '0 auto' }}>
            New leads submitted from the website Contact page or Hero CTA will stream here in real-time from Cloud Firestore.
          </p>
        </div>
      ) : (
        <div className="inquiries-cards-grid">
          {filtered.map((inq) => {
            const isNew = inq.status === 'New';
            return (
              <div
                key={inq.id}
                style={{
                  backgroundColor: '#FFFFFF',
                  borderRadius: '16px',
                  border: isNew ? '1.5px solid #00C952' : '1px solid #E2E8F0',
                  boxShadow: isNew
                    ? '0 10px 24px rgba(0, 201, 82, 0.12)'
                    : '0 4px 14px rgba(15, 23, 42, 0.04)',
                  padding: '20px 22px',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  minHeight: '260px',
                }}
              >
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
                    <span
                      style={{
                        fontSize: '0.72rem',
                        fontWeight: 800,
                        padding: '4px 10px',
                        borderRadius: '999px',
                        backgroundColor:
                          inq.status === 'Converted'
                            ? '#ECFDF5'
                            : inq.status === 'Contacted'
                            ? '#EFF6FF'
                            : '#FEF3C7',
                        color:
                          inq.status === 'Converted'
                            ? '#059669'
                            : inq.status === 'Contacted'
                            ? '#2563EB'
                            : '#D97706',
                        textTransform: 'uppercase',
                        letterSpacing: '0.05em',
                      }}
                    >
                      {inq.status || 'New'}
                    </span>

                    <span style={{ fontSize: '0.74rem', color: '#94A3B8', fontWeight: 600 }}>
                      {inq.submittedAt
                        ? new Date(inq.submittedAt).toLocaleDateString('en-IN', {
                            month: 'short',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit',
                          })
                        : 'Recent'}
                    </span>
                  </div>

                  <h3 style={{ fontSize: '1.2rem', fontWeight: 800, color: '#0F172A', marginBottom: '6px' }}>
                    {inq.name || 'Prospective Member'}
                  </h3>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginBottom: '12px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.86rem', color: '#334155', fontWeight: 600 }}>
                      <Phone size={14} color="#008A38" />
                      <a href={`tel:${inq.phone}`} style={{ color: '#008A38', textDecoration: 'none', fontWeight: 700 }}>
                        {inq.phone}
                      </a>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.8rem', color: '#64748B' }}>
                      <MapPin size={14} color="#94A3B8" />
                      <span>{inq.branch || 'Respire Sangli'}</span>
                    </div>
                    <div style={{ fontSize: '0.8rem', color: '#475569', fontWeight: 700 }}>
                      Interested in: <span style={{ color: '#008A38' }}>{inq.service || 'Fitness'}</span> • Program: {inq.program || 'Standard'}
                    </div>
                  </div>

                  {inq.notes && (
                    <div
                      style={{
                        padding: '10px 12px',
                        backgroundColor: '#F8FAFC',
                        borderRadius: '8px',
                        fontSize: '0.82rem',
                        color: '#475569',
                        fontStyle: 'italic',
                        marginBottom: '14px',
                        borderLeft: '3px solid #00C952',
                        wordBreak: 'break-word',
                      }}
                    >
                      "{inq.notes}"
                    </div>
                  )}
                </div>

                {/* Action Buttons */}
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', paddingTop: '14px', borderTop: '1px solid #F1F5F9' }}>
                  <button
                    onClick={() => openWhatsApp(inq)}
                    style={{
                      flex: 1,
                      padding: '9px 12px',
                      borderRadius: '8px',
                      backgroundColor: '#25D366',
                      color: '#FFFFFF',
                      border: 'none',
                      fontSize: '0.82rem',
                      fontWeight: 800,
                      cursor: 'pointer',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '6px',
                      boxShadow: '0 2px 8px rgba(37, 211, 102, 0.25)',
                    }}
                  >
                    <ExternalLink size={13} />
                    <span>WhatsApp</span>
                  </button>

                  <select
                    value={inq.status || 'New'}
                    onChange={(e) => handleStatusChange(inq.id, e.target.value)}
                    style={{
                      padding: '8px 10px',
                      borderRadius: '8px',
                      border: '1px solid #CBD5E1',
                      fontSize: '0.78rem',
                      fontWeight: 700,
                      backgroundColor: '#FFFFFF',
                      color: '#0F172A',
                      cursor: 'pointer',
                    }}
                  >
                    <option value="New">Mark New</option>
                    <option value="Contacted">Mark Contacted</option>
                    <option value="Converted">Mark Converted</option>
                  </select>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <style>{`
        .inquiries-cards-grid {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 20px;
        }
        @media (max-width: 1240px) {
          .inquiries-cards-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 16px;
          }
        }
        @media (max-width: 720px) {
          .inquiries-cards-grid {
            grid-template-columns: 1fr;
            gap: 14px;
          }
        }
      `}</style>
    </div>
  );
}
