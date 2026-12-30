import { useState } from 'react';

const plans = ['01', '02', '03', '04', '05', '06', '07', '08'];
const blockCapitalEmployeeFields = new Set(['employeeFullName', 'employeeInitialsName']);
const blockCapitalDependantFields = new Set(['fullName', 'initialsName']);
const apiBaseUrl = (import.meta.env.VITE_API_BASE_URL ?? '').replace(/\/+$/, '');

const blankApplication = () => ({
  personalFileNumber: '',
  employeeFullName: '',
  employeeInitialsName: '',
  gender: '',
  civilStatus: '',
  nicNumber: '',
  dateOfBirth: '',
  email: '',
  whatsappNumber: '',
  bankAccountNumber: '',
  bankName: '',
  plan: '',
});

const blankDependant = () => ({
  id: `${Date.now()}-${Math.random()}`,
  fullName: '',
  initialsName: '',
  relationship: '',
  dateOfBirth: '',
  nicNumber: '',
});

function Field({ label, name, value, onChange, type = 'text', required = false, hint, autoComplete }) {
  return (
    <label className="field" htmlFor={name}>
      <span className="field-label">
        {label}
        {required && <span className="required-mark" aria-label="required"> *</span>}
      </span>
      {hint && <span className="field-hint">{hint}</span>}
      <input
        id={name}
        name={name}
        type={type}
        value={value}
        onChange={onChange}
        required={required}
        autoComplete={autoComplete}
      />
    </label>
  );
}

function SectionHeading({ number, title, description }) {
  return (
    <div className="section-heading">
      <span className="section-number">{number}</span>
      <div>
        <h2>{title}</h2>
        {description && <p>{description}</p>}
      </div>
    </div>
  );
}

function App() {
  const [application, setApplication] = useState(blankApplication);
  const [dependants, setDependants] = useState([]);
  const [declaration, setDeclaration] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const updateApplication = (event) => {
    const { name, value } = event.target;
    const formattedValue = blockCapitalEmployeeFields.has(name) ? value.toUpperCase() : value;
    setApplication((current) => ({ ...current, [name]: formattedValue }));
  };

  const updateDependant = (id, field, value) => {
    const formattedValue = blockCapitalDependantFields.has(field) ? value.toUpperCase() : value;
    setDependants((current) =>
      current.map((dependant) => (dependant.id === id ? { ...dependant, [field]: formattedValue } : dependant)),
    );
  };

  const submitApplication = async (event) => {
    event.preventDefault();
    setErrorMessage('');
    setSubmitting(true);

    const payload = {
      ...application,
      dependants: dependants.map(({ id, ...dependant }) => dependant),
      declaration,
    };

    try {
      const response = await fetch(`${apiBaseUrl}/api/submissions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'We could not submit your application. Please try again.');
      }

      setApplication(blankApplication());
      setDependants([]);
      setDeclaration(false);
      setSubmitted(true);
    } catch (error) {
      setErrorMessage(error.message || 'Unable to reach the service. Check your connection and try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <main className="page-shell">
        <div className="success-card" role="status" aria-live="polite">
          <div className="success-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24"><path d="m5 12 4.5 4.5L19 7" /></svg>
          </div>
          <p className="eyebrow">APPLICATION RECEIVED</p>
          <h1>Thank you for applying.</h1>
          <p className="success-copy">
            Your dependant enrollment application for the 2027 Medical Insurance Scheme has been
            submitted.
          </p>
          <button className="button button-primary" onClick={() => setSubmitted(false)}>
            Submit another application
          </button>
        </div>
        <p className="page-footer">MEDICAL INSURANCE SCHEME <span>·</span> 2027</p>
      </main>
    );
  }

  return (
    <main className="page-shell">
      <header className="masthead">
        <a className="brand" href="#top" aria-label="Medical Insurance Scheme home">
          <span className="brand-mark" aria-hidden="true">
            <svg viewBox="0 0 32 32"><path d="M16 5v22M5 16h22" /></svg>
          </span>
          <span className="brand-name">HEALTH<span> / </span>BENEFITS</span>
        </a>
        <span className="masthead-year">ENROLLMENT <span>·</span> 2027</span>
      </header>

      <section className="hero" id="top">
        <div className="hero-copy">
          <p className="eyebrow"><span className="eyebrow-line" /> MEDICAL INSURANCE SCHEME</p>
          <h2>APPLICATION FORM FOR THE INCLUSION OF DEPENDANTS UNDER THE MEDICAL INSURANCE SCHEME  2027</h2>
          <p className="hero-description">
            Complete this application to enroll your dependants in the 2027 Medical Insurance Scheme.
          </p>
          <div className="hero-meta">
            <span className="meta-dot" />
            <span>All fields marked <b>*</b> are required</span>
          </div>
        </div>
      </section>

      <div className="form-layout">
        <aside className="side-note">
          <div className="side-note-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24"><path d="M12 3 4.5 6v5.2c0 4.7 3.2 8 7.5 9.8 4.3-1.8 7.5-5.1 7.5-9.8V6L12 3Z" /><path d="m9 12 2 2 4-4" /></svg>
          </div>
          <h3>A note on your information</h3>
          <p>Your application details are encrypted before they are stored.</p>
          <div className="side-note-rule" />
          <p className="side-note-small">Please have your employee and dependant details ready before you begin.</p>
        </aside>

        <form className="application-form" onSubmit={submitApplication}>
          <section className="form-section">
            <SectionHeading
              number="01"
              title="Employee details"
              description="Enter your personal and contact information as it appears on your official documents."
            />
            <div className="field-grid">
              <Field label="Personal file number" name="personalFileNumber" value={application.personalFileNumber} onChange={updateApplication} required autoComplete="off" />
              <Field label="National Identity Card (NIC) number" name="nicNumber" value={application.nicNumber} onChange={updateApplication} required autoComplete="off" />
              <Field label="Full name" name="employeeFullName" value={application.employeeFullName} onChange={updateApplication} required hint="In block capitals" autoComplete="name" />
              <Field label="Name with initials" name="employeeInitialsName" value={application.employeeInitialsName} onChange={updateApplication} required hint="In block capitals" />
              <fieldset className="choice-field">
                <legend>Gender <span className="required-mark">*</span></legend>
                <div className="choice-row">
                  {['Male', 'Female'].map((gender) => (
                    <label className="choice" key={gender}>
                      <input type="radio" name="gender" value={gender} checked={application.gender === gender} onChange={updateApplication} required />
                      <span className="custom-radio" />
                      <span>{gender}</span>
                    </label>
                  ))}
                </div>
              </fieldset>
              <fieldset className="choice-field">
                <legend>Civil status <span className="required-mark">*</span></legend>
                <div className="choice-row">
                  {['Single', 'Married'].map((status) => (
                    <label className="choice" key={status}>
                      <input type="radio" name="civilStatus" value={status} checked={application.civilStatus === status} onChange={updateApplication} required />
                      <span className="custom-radio" />
                      <span>{status}</span>
                    </label>
                  ))}
                </div>
              </fieldset>
              <Field label="Date of birth" name="dateOfBirth" type="date" value={application.dateOfBirth} onChange={updateApplication} required />
              <Field label="Email address" name="email" type="email" value={application.email} onChange={updateApplication} required autoComplete="email" />
              <Field label="WhatsApp number" name="whatsappNumber" type="tel" value={application.whatsappNumber} onChange={updateApplication} required autoComplete="tel" />
              <Field label="Bank account number" name="bankAccountNumber" value={application.bankAccountNumber} onChange={updateApplication} required autoComplete="off" />
              <Field label="Name of the bank" name="bankName" value={application.bankName} onChange={updateApplication} required />
            </div>
          </section>

          <section className="form-section">
            <SectionHeading
              number="02"
              title="Choose your medical plan"
              description="Please select carefully. Changes to your selection will not be permitted thereafter."
            />
            <fieldset className="plan-fieldset">
              <legend className="visually-hidden">Medical insurance plan</legend>
              <div className="plan-grid">
                {plans.map((plan) => (
                  <label className={`plan-option${application.plan === plan ? ' selected' : ''}`} key={plan}>
                    <input type="radio" name="plan" value={plan} checked={application.plan === plan} onChange={updateApplication} required />
                    <span className="plan-radio" />
                    <span className="plan-label">Plan <b>{plan}</b></span>
                  </label>
                ))}
              </div>
            </fieldset>
          </section>

          <section className="form-section dependants-section">
            <SectionHeading
              number="03"
              title="Your dependants"
              description="Add up to five dependants. These details are optional; add only the people you wish to enroll."
            />
            {dependants.length > 0 && (
              <div className="dependant-list">
                {dependants.map((dependant, index) => (
                  <fieldset className="dependant-card" key={dependant.id}>
                    <div className="dependant-card-heading">
                      <legend>Dependant {String(index + 1).padStart(2, '0')}</legend>
                      <button
                        className="remove-button"
                        type="button"
                        onClick={() => setDependants((current) => current.filter((item) => item.id !== dependant.id))}
                        aria-label={`Remove dependant ${index + 1}`}
                      >
                        Remove
                      </button>
                    </div>
                    <div className="field-grid">
                      <Field label="Full name" name={`dependant-${dependant.id}-fullName`} value={dependant.fullName} onChange={(event) => updateDependant(dependant.id, 'fullName', event.target.value)} hint="In block capitals" />
                      <Field label="Name with initials" name={`dependant-${dependant.id}-initialsName`} value={dependant.initialsName} onChange={(event) => updateDependant(dependant.id, 'initialsName', event.target.value)} hint="In block capitals" />
                      <Field label="Relationship to employee" name={`dependant-${dependant.id}-relationship`} value={dependant.relationship} onChange={(event) => updateDependant(dependant.id, 'relationship', event.target.value)} hint="For example, spouse, son, daughter, mother or father" />
                      <Field label="Date of birth" name={`dependant-${dependant.id}-dateOfBirth`} type="date" value={dependant.dateOfBirth} onChange={(event) => updateDependant(dependant.id, 'dateOfBirth', event.target.value)} />
                      <Field label="NIC number" name={`dependant-${dependant.id}-nicNumber`} value={dependant.nicNumber} onChange={(event) => updateDependant(dependant.id, 'nicNumber', event.target.value)} />
                    </div>
                  </fieldset>
                ))}
              </div>
            )}
            {dependants.length < 5 && (
              <button className="add-dependant-button" type="button" onClick={() => setDependants((current) => [...current, blankDependant()])}>
                <span className="add-icon" aria-hidden="true">+</span>
                <span><b>Add a dependant</b><small>{dependants.length} of 5 added</small></span>
                <svg className="add-arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6" /></svg>
              </button>
            )}
          </section>

          <section className="form-section declaration-section">
            <SectionHeading number="04" title="Declaration" />
            <label className="declaration-check">
              <input type="checkbox" checked={declaration} onChange={(event) => setDeclaration(event.target.checked)} required />
              <span className="custom-checkbox" aria-hidden="true">
                <svg viewBox="0 0 16 16"><path d="m3 8 3.2 3.2L13 4.5" /></svg>
              </span>
              <span>
                I hereby declare that the information provided in this form is true, accurate and
                complete to the best of my knowledge. I understand that any incorrect or misleading
                information may affect the processing of my application under the Medical Insurance
                Scheme – 2027.
                <span className="required-mark"> *</span>
              </span>
            </label>
          </section>

          {errorMessage && <p className="form-error" role="alert">{errorMessage}</p>}

          <div className="form-submit">
            <p><span className="required-mark">*</span> Required fields</p>
            <button className="button button-primary" type="submit" disabled={submitting}>
              {submitting ? 'Submitting…' : 'Submit application'}
              {!submitting && <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6" /></svg>}
            </button>
          </div>
        </form>
      </div>

      <footer className="page-footer">MEDICAL INSURANCE SCHEME <span>·</span> 2027</footer>
    </main>
  );
}

export default App;
