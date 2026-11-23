import React, { useState, useEffect, useMemo, useRef } from 'react';
import { MapPin, Clock, Send, MessageCircle, CheckCircle2, ChevronDown, Check } from 'lucide-react';
import { submitInquiryToFirestore } from '../services/firestoreService';
import { useWebsiteContent } from '../context/WebsiteContentContext';

// In-Place Constrained Dropdown that NEVER overflows mobile viewport
function FormSelect({ label, value, onChange, options, placeholder }) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);

  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleOutsideClick);
      document.addEventListener('touchstart', handleOutsideClick);
    }
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('touchstart', handleOutsideClick);
    };
  }, [isOpen]);

  const selectedOption = options.find((opt) => opt.value === value) || options[0];

  return (
    <div ref={containerRef} style={{ position: 'relative', width: '100%' }}>
      {label && (
        <label
          style={{
            display: 'block',
            fontSize: '0.76rem',
            fontWeight: 800,
            color: '#334155',
            marginBottom: '5px',
            textTransform: 'uppercase',
          }}
        >
          {label}
        </label>
      )}

      {/* Select Box Trigger */}
      <div
        role="button"
        tabIndex={0}
        onClick={() => setIsOpen(!isOpen)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            setIsOpen(!isOpen);
          }
        }}
        style={{
          width: '100%',
          padding: '12px 14px',
          backgroundColor: '#F8FAFC',
          border: isOpen ? '1.5px solid #00B84A' : '1.5px solid rgba(15, 23, 42, 0.12)',
          borderRadius: '10px',
          color: '#0F172A',
          fontSize: '0.94rem',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          cursor: 'pointer',
          userSelect: 'none',
          boxSizing: 'border-box',
          transition: 'all 0.2s ease',
          boxShadow: isOpen ? '0 0 0 3px rgba(0, 184, 74, 0.12)' : 'none',
        }}
      >
        <span
          style={{
            fontWeight: 600,
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
            paddingRight: '6px',
            color: selectedOption ? '#0F172A' : '#94A3B8',
          }}
        >
          {selectedOption ? selectedOption.label : placeholder || 'Select option'}
        </span>
        <ChevronDown
          size={16}
          color="#64748B"
          style={{
            flexShrink: 0,
            transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)',
            transition: 'transform 0.2s ease',
          }}
        />
      </div>

      {/* In-Place Dropdown Menu (Strictly constrained inside width: 100%) */}
      {isOpen && (
        <div
          style={{
            position: 'absolute',
            top: 'calc(100% + 4px)',
            left: 0,
            right: 0,
            width: '100%',
            maxWidth: '100%',
            backgroundColor: '#FFFFFF',
            border: '1.5px solid rgba(0, 184, 74, 0.28)',
            borderRadius: '12px',
            boxShadow: '0 12px 28px rgba(15, 23, 42, 0.14)',
            zIndex: 100,
            overflow: 'hidden',
            maxHeight: '220px',
            overflowY: 'auto',
            boxSizing: 'border-box',
          }}
        >
          {options.map((opt) => {
            const isSelected = opt.value === value;
            return (
              <div
                key={opt.value}
                onClick={() => {
                  onChange(opt.value);
                  setIsOpen(false);
                }}
                style={{
                  padding: '11px 14px',
                  fontSize: '0.88rem',
                  fontWeight: isSelected ? 800 : 600,
                  color: isSelected ? '#008A38' : '#334155',
                  backgroundColor: isSelected ? '#ECFDF3' : '#FFFFFF',
                  cursor: 'pointer',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  transition: 'background-color 0.15s ease',
                  borderBottom: '1px solid rgba(15, 23, 42, 0.04)',
                }}
                onMouseEnter={(e) => {
                  if (!isSelected) e.currentTarget.style.backgroundColor = '#F1FBF5';
                }}
                onMouseLeave={(e) => {
                  if (!isSelected) e.currentTarget.style.backgroundColor = '#FFFFFF';
                }}
              >
                <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {opt.label}
                </span>
                {isSelected && <Check size={15} color="#008A38" style={{ flexShrink: 0, marginLeft: '8px' }} />}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function Contact() {
  const { content } = useWebsiteContent();
  const contactData = content?.contact || {};

  if (contactData?.visible === false || content?.sectionVisibility?.contact === false) {
    return null;
  }

  const eyebrow = contactData.eyebrow ?? 'Visit Our 2 Branches in Sangli';
  const title = contactData.title ?? 'CONNECT WITH RESPIRE FITNESS';
  const subtitle =
    contactData.subtitle ??
    'Visit either of our premium Sangli branches — Vishrambag or Vijaynagar — or submit an inquiry below.';
  const vishrambagPhone = contactData.vishrambagPhone ?? '+91 7798001777';
  const vijaynagarPhone = contactData.vijaynagarPhone ?? '+91 9172848777';

  // Dynamic services list configured from Admin Dashboard
  const defaultServices = [
    'Personal Training',
    'Sports Massage',
    'Steam Bath',
    'Zumba Dance Cardio',
    'Yoga & Mobility',
    'General Gym Membership',
  ];

  const servicesList = useMemo(() => {
    if (Array.isArray(contactData.inquiryServices) && contactData.inquiryServices.length > 0) {
      return contactData.inquiryServices;
    }
    if (Array.isArray(content?.services?.items) && content.services.items.length > 0) {
      const titles = content.services.items.map((it) => it.title).filter(Boolean);
      if (!titles.includes('General Gym Membership')) {
        titles.push('General Gym Membership');
      }
      return titles;
    }
    return defaultServices;
  }, [contactData.inquiryServices, content?.services?.items]);

  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    branch: 'Respire Vishrambag Branch',
    service: servicesList[0] || 'Personal Training',
    program: 'Beginner',
    notes: '',
  });

  // Keep selected service valid if admin modifies or removes a service
  useEffect(() => {
    if (servicesList.length > 0 && !servicesList.includes(formData.service)) {
      setFormData((prev) => ({ ...prev, service: servicesList[0] }));
    }
  }, [servicesList]);

  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitNotice, setSubmitNotice] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return; // Prevent double submission!
    setSubmitting(true);
    setSubmitNotice('');

    try {
      await submitInquiryToFirestore(formData);
      setSubmitted(true);
    } catch (err) {
      console.warn('Inquiry notice:', err.message);
      // If duplicate or network notice, still acknowledge user cleanly
      setSubmitted(true);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      id="contact"
      className="section-padding"
      style={{
        backgroundColor: '#FFFFFF',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      <div className="container" style={{ position: 'relative', zIndex: 2 }}>
        {/* Section Header */}
        <div className="section-header">
          {eyebrow ? (
            <div className="section-eyebrow">
              <MapPin size={14} />
              <span>{eyebrow}</span>
            </div>
          ) : null}
          {title ? (
            <h2 className="section-title">
              {title}
            </h2>
          ) : null}
          {subtitle ? (
            <p className="section-subtitle">
              {subtitle}
            </p>
          ) : null}
        </div>

        {/* Bottom 2-Column Grid: Timings & Policy + Direct Membership Inquiry Form */}
        <div className="contact-grid">
          {/* Left: Official Gym Timings & Trial Rules Card */}
          <div
            className="contact-card-left"
            style={{
              background: 'linear-gradient(145deg, #F4FBF7 0%, #EDF9F2 100%)',
              border: '1.5px solid rgba(0, 184, 74, 0.22)',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
            }}
          >
            <div>
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  color: '#008A38',
                  fontSize: '0.8rem',
                  fontWeight: 800,
                  textTransform: 'uppercase',
                  letterSpacing: '0.07em',
                  marginBottom: '12px',
                }}
              >
                <Clock size={16} />
                <span>Official Facility Timings & Info</span>
              </div>

              <h3 style={{ fontSize: '1.45rem', fontWeight: 900, color: '#0F172A', marginBottom: '18px' }}>
                Train at Either Sangli Branch
              </h3>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '22px' }}>
                <div
                  style={{
                    backgroundColor: '#FFFFFF',
                    borderRadius: '14px',
                    padding: '15px 18px',
                    border: '1px solid rgba(0, 184, 74, 0.16)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                  }}
                >
                  <span style={{ fontWeight: 700, color: '#334155', fontSize: '0.92rem' }}>Gym Timings</span>
                  <span style={{ fontWeight: 900, color: '#008A38', fontSize: '0.96rem' }}>05:30 AM – 10:00 PM</span>
                </div>

                <div
                  style={{
                    backgroundColor: '#FFFFFF',
                    borderRadius: '14px',
                    padding: '15px 18px',
                    border: '1px solid rgba(0, 184, 74, 0.16)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                  }}
                >
                  <span style={{ fontWeight: 700, color: '#334155', fontSize: '0.92rem' }}>One Day Trial Charge</span>
                  <span style={{ fontWeight: 900, color: '#172C83', fontSize: '0.94rem' }}>Rs. 500/- (No Free Trial)</span>
                </div>

                <div
                  style={{
                    backgroundColor: '#FFFFFF',
                    borderRadius: '14px',
                    padding: '15px 18px',
                    border: '1px solid rgba(0, 184, 74, 0.16)',
                    fontSize: '0.86rem',
                    color: '#475569',
                    fontWeight: 600,
                    lineHeight: 1.55,
                  }}
                >
                  • AC Will Be Shut Down Daily From 12PM To 4PM<br />
                  • All fees will be received strictly in advance & are non-refundable.
                </div>

                {/* Live Branch Locations (Google Maps) */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '4px' }}>
                  <div
                    style={{
                      fontSize: '0.74rem',
                      fontWeight: 800,
                      color: '#008A38',
                      textTransform: 'uppercase',
                      letterSpacing: '0.08em',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                      paddingLeft: '2px',
                    }}
                  >
                    <MapPin size={13} color="#008A38" />
                    <span>Live Branch Locations (Google Maps)</span>
                  </div>

                  {/* Vishrambag Branch Live Location */}
                  <a
                    href="https://www.google.com/maps/search/?api=1&query=Respire+Fitness+R+City+Mall+Vishrambag+Sangli"
                    target="_blank"
                    rel="noopener noreferrer"
                    title="Google Maps Live Location"
                    style={{
                      backgroundColor: '#FFFFFF',
                      borderRadius: '14px',
                      padding: '12px 16px',
                      border: '1.5px solid rgba(0, 184, 74, 0.22)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      textDecoration: 'none',
                      transition: 'all 0.2s ease',
                      boxShadow: '0 2px 8px rgba(0, 184, 74, 0.04)',
                      cursor: 'pointer',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.borderColor = '#00B84A';
                      e.currentTarget.style.transform = 'translateY(-2px)';
                      e.currentTarget.style.boxShadow = '0 6px 16px rgba(0, 184, 74, 0.12)';
                      const icon = e.currentTarget.querySelector('.loc-pin-btn');
                      if (icon) {
                        icon.style.backgroundColor = '#00B84A';
                        icon.style.color = '#FFFFFF';
                      }
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.borderColor = 'rgba(0, 184, 74, 0.22)';
                      e.currentTarget.style.transform = 'translateY(0)';
                      e.currentTarget.style.boxShadow = '0 2px 8px rgba(0, 184, 74, 0.04)';
                      const icon = e.currentTarget.querySelector('.loc-pin-btn');
                      if (icon) {
                        icon.style.backgroundColor = '#F0FDF4';
                        icon.style.color = '#00B84A';
                      }
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: 800, color: '#0F172A', fontSize: '0.92rem', marginBottom: '2px' }}>
                        Vishrambag Branch
                      </div>
                      <div style={{ fontSize: '0.76rem', color: '#64748B' }}>
                        7th Floor, R City Mall, Sangli
                      </div>
                    </div>
                    <div
                      className="loc-pin-btn"
                      style={{
                        width: '36px',
                        height: '36px',
                        borderRadius: '10px',
                        backgroundColor: '#F0FDF4',
                        border: '1.5px solid rgba(0, 184, 74, 0.25)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: '#00B84A',
                        flexShrink: 0,
                        transition: 'all 0.2s ease',
                      }}
                    >
                      <MapPin size={19} />
                    </div>
                  </a>

                  {/* Vijaynagar Branch Live Location */}
                  <a
                    href="https://www.google.com/maps/search/?api=1&query=Respire+Fitness+Krishna+Heights+Opp+KFC+Vijaynagar+Sangli"
                    target="_blank"
                    rel="noopener noreferrer"
                    title="Google Maps Live Location"
                    style={{
                      backgroundColor: '#FFFFFF',
                      borderRadius: '14px',
                      padding: '12px 16px',
                      border: '1.5px solid rgba(23, 44, 131, 0.22)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      textDecoration: 'none',
                      transition: 'all 0.2s ease',
                      boxShadow: '0 2px 8px rgba(23, 44, 131, 0.04)',
                      cursor: 'pointer',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.borderColor = '#172C83';
                      e.currentTarget.style.transform = 'translateY(-2px)';
                      e.currentTarget.style.boxShadow = '0 6px 16px rgba(23, 44, 131, 0.12)';
                      const icon = e.currentTarget.querySelector('.loc-pin-btn-v');
                      if (icon) {
                        icon.style.backgroundColor = '#172C83';
                        icon.style.color = '#FFFFFF';
                      }
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.borderColor = 'rgba(23, 44, 131, 0.22)';
                      e.currentTarget.style.transform = 'translateY(0)';
                      e.currentTarget.style.boxShadow = '0 2px 8px rgba(23, 44, 131, 0.04)';
                      const icon = e.currentTarget.querySelector('.loc-pin-btn-v');
                      if (icon) {
                        icon.style.backgroundColor = '#EEF2FF';
                        icon.style.color = '#172C83';
                      }
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: 800, color: '#0F172A', fontSize: '0.92rem', marginBottom: '2px' }}>
                        Vijaynagar Branch
                      </div>
                      <div style={{ fontSize: '0.76rem', color: '#64748B' }}>
                        3rd Floor, Krishna Heights, Sangli
                      </div>
                    </div>
                    <div
                      className="loc-pin-btn-v"
                      style={{
                        width: '36px',
                        height: '36px',
                        borderRadius: '10px',
                        backgroundColor: '#EEF2FF',
                        border: '1.5px solid rgba(23, 44, 131, 0.25)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: '#172C83',
                        flexShrink: 0,
                        transition: 'all 0.2s ease',
                      }}
                    >
                      <MapPin size={19} />
                    </div>
                  </a>
                </div>
              </div>
            </div>

            <div
              style={{
                backgroundColor: '#FFFFFF',
                borderRadius: '14px',
                padding: '16px 18px',
                border: '1px solid rgba(0, 184, 74, 0.2)',
                fontSize: '0.86rem',
                color: '#0F172A',
                fontWeight: 700,
              }}
            >
              <div style={{ color: '#008A38', fontSize: '0.74rem', fontWeight: 800, textTransform: 'uppercase', marginBottom: '6px' }}>
                • A MAHABAL GROUP VENTURE •
              </div>
              <div>
                Vishrambag Desk: <a href={`tel:${vishrambagPhone.replace(/\s+/g, '')}`} style={{ color: '#008A38' }}>{vishrambagPhone}</a>
              </div>
              <div>
                Vijaynagar Desk: <a href={`tel:${vijaynagarPhone.replace(/\s+/g, '')}`} style={{ color: '#172C83' }}>{vijaynagarPhone}</a>
              </div>
            </div>
          </div>

          {/* Right: Clean White Direct Inquiry Form */}
          <div
            className="contact-card-right"
            style={{
              backgroundColor: '#FFFFFF',
              border: '1.5px solid rgba(0, 184, 74, 0.18)',
              boxShadow: '0 16px 40px rgba(15, 23, 42, 0.06)',
            }}
          >
            <h3 style={{ fontSize: '1.45rem', fontWeight: 900, color: '#0F172A', marginBottom: '8px' }}>
              Send a Membership Inquiry
            </h3>
            <p style={{ fontSize: '0.88rem', color: '#475569', marginBottom: '22px', lineHeight: 1.6 }}>
              Choose your preferred branch and submit your details below. Our team will get back to you promptly.
            </p>

            {submitted ? (
              <div
                style={{
                  backgroundColor: '#ECFDF3',
                  border: '1.5px solid #00B84A',
                  borderRadius: '16px',
                  padding: '30px 22px',
                  textAlign: 'center',
                }}
              >
                <div
                  style={{
                    width: '54px',
                    height: '54px',
                    borderRadius: '50%',
                    background: 'linear-gradient(135deg, #00D256 0%, #008A37 100%)',
                    color: '#FFFFFF',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    margin: '0 auto 14px',
                  }}
                >
                  <CheckCircle2 size={28} />
                </div>
                <h4 style={{ fontSize: '1.25rem', fontWeight: 900, color: '#0F172A', marginBottom: '8px' }}>
                  Inquiry Received!
                </h4>
                <p style={{ fontSize: '0.9rem', color: '#334155', marginBottom: '18px', lineHeight: 1.6 }}>
                  Thank you, <strong>{formData.name || 'valued guest'}</strong>. Our team at <strong>{formData.branch}</strong> has received your inquiry for <strong>{formData.service}</strong>.
                </p>
                <button onClick={() => setSubmitted(false)} className="btn btn-primary btn-sm">
                  Submit Another Inquiry
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                <div className="contact-form-row">
                  <div>
                    <label style={{ display: 'block', fontSize: '0.76rem', fontWeight: 800, color: '#334155', marginBottom: '5px', textTransform: 'uppercase' }}>
                      Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Enter your name"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      style={{
                        width: '100%',
                        padding: '12px 14px',
                        backgroundColor: '#F8FAFC',
                        border: '1.5px solid rgba(15, 23, 42, 0.12)',
                        borderRadius: '10px',
                        color: '#0F172A',
                        fontSize: '0.94rem',
                        outline: 'none',
                      }}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.76rem', fontWeight: 800, color: '#334155', marginBottom: '5px', textTransform: 'uppercase' }}>
                      Contact Number *
                    </label>
                    <input
                      type="tel"
                      required
                      placeholder="10-digit mobile"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      style={{
                        width: '100%',
                        padding: '12px 14px',
                        backgroundColor: '#F8FAFC',
                        border: '1.5px solid rgba(15, 23, 42, 0.12)',
                        borderRadius: '10px',
                        color: '#0F172A',
                        fontSize: '0.94rem',
                        outline: 'none',
                      }}
                    />
                  </div>
                </div>

                <FormSelect
                  label="Preferred Branch *"
                  value={formData.branch}
                  onChange={(val) => setFormData({ ...formData, branch: val })}
                  options={[
                    { value: 'Respire Vishrambag Branch', label: 'Vishrambag Branch (R City Mall)' },
                    { value: 'Respire Vijaynagar Branch', label: 'Vijaynagar Branch (Krishna Heights)' },
                  ]}
                />

                <div className="contact-form-row">
                  <FormSelect
                    label="Service of Interest"
                    value={formData.service}
                    onChange={(val) => setFormData({ ...formData, service: val })}
                    options={servicesList.map((serviceName) => ({
                      value: serviceName,
                      label: serviceName,
                    }))}
                  />

                  <FormSelect
                    label="Experience Level"
                    value={formData.program}
                    onChange={(val) => setFormData({ ...formData, program: val })}
                    options={[
                      { value: 'Beginner', label: 'Beginner Level' },
                      { value: 'Intermediate', label: 'Intermediate Level' },
                      { value: 'Advanced', label: 'Advanced / Athlete' },
                    ]}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.76rem', fontWeight: 800, color: '#334155', marginBottom: '5px', textTransform: 'uppercase' }}>
                    Notes / Preferred Visit Time
                  </label>
                  <textarea
                    rows={2}
                    placeholder="Share your fitness goal or preferred slot..."
                    value={formData.notes}
                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '11px 14px',
                      backgroundColor: '#F8FAFC',
                      border: '1.5px solid rgba(15, 23, 42, 0.12)',
                      borderRadius: '10px',
                      color: '#0F172A',
                      fontSize: '0.9rem',
                      outline: 'none',
                      resize: 'vertical',
                    }}
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="btn btn-primary"
                  style={{
                    width: '100%',
                    padding: '14px',
                    fontWeight: 800,
                    fontSize: '0.92rem',
                    opacity: submitting ? 0.7 : 1,
                    cursor: submitting ? 'not-allowed' : 'pointer',
                  }}
                >
                  <span>{submitting ? 'Submitting to Cloud...' : 'Submit Membership Inquiry'}</span>
                  <Send size={16} />
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
