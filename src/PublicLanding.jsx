
import React, { useEffect, useMemo, useState } from "react";
import "./PublicLanding.css";

const PLAN_STORAGE_KEY = "moviqMembershipPlans";
const APPLICATION_STORAGE_KEY = "moviqPendingApplications";

const DEFAULT_PLANS = [
  {
    id: "basic",
    name: "Basic",
    price: 5000,
    duration: "1 month",
    features: ["Gym Access", "Locker Access"],
  },
  {
    id: "standard",
    name: "Standard",
    price: 12000,
    duration: "1 month",
    features: [
      "Gym Access",
      "Group Classes",
      "Personal Training",
    ],
    popular: true,
  },
  {
    id: "premium",
    name: "Premium",
    price: 17000,
    duration: "1 month",
    features: [
      "All Standard Benefits",
      "Unlimited Classes",
      "Personal Training",
    ],
  },
];

function normalizePlans(savedPlans) {
  const source = Array.isArray(savedPlans)
    ? savedPlans
    : Array.isArray(savedPlans?.plans)
      ? savedPlans.plans
      : null;

  if (!source || source.length === 0) {
    return DEFAULT_PLANS;
  }

  return source.map((plan, index) => {
    const rawFeatures =
      plan.features ?? plan.benefits ?? plan.description ?? [];

    const features = Array.isArray(rawFeatures)
      ? rawFeatures
      : typeof rawFeatures === "string"
        ? rawFeatures
            .split(/\n|,/)
            .map((item) => item.trim())
            .filter(Boolean)
        : [];

    const rawPrice = String(
      plan.price ?? plan.amount ?? "0"
    );

    const price =
      Number(rawPrice.replace(/[^\d.]/g, "")) || 0;

    return {
      id: String(
        plan.id ?? plan.name ?? `plan-${index}`
      ),
      name: plan.name ?? plan.title ?? `Plan ${index + 1}`,
      price,
      duration: plan.duration ?? plan.period ?? "1 month",
      features,
      popular:
        Boolean(plan.popular) ||
        String(plan.name ?? "").toLowerCase() === "standard",
    };
  });
}

function readPlans() {
  try {
    const saved = localStorage.getItem(PLAN_STORAGE_KEY);

    return saved
      ? normalizePlans(JSON.parse(saved))
      : DEFAULT_PLANS;
  } catch (error) {
    console.error(
      "Could not load MOVIQ membership plans:",
      error
    );

    return DEFAULT_PLANS;
  }
}

function formatPrice(price) {
  return `Br. ${Number(price).toLocaleString("en-US")}`;
}

export default function PublicLanding({ onAdminLogin }) {
  const [plans, setPlans] = useState(readPlans);

  const [showRegistration, setShowRegistration] = useState(false);
  const [detailsPlan, setDetailsPlan] = useState(null);

  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    fullName: "",
    phone: "",
    email: "",
    sex: "",
    age: "",
    plan: "",
  });

  // Refresh plans when Admin updates them.
  useEffect(() => {
    const refreshPlans = () => {
      setPlans(readPlans());
    };

    window.addEventListener("storage", refreshPlans);
    window.addEventListener("moviqPlansUpdated", refreshPlans);

    return () => {
      window.removeEventListener("storage", refreshPlans);
      window.removeEventListener("moviqPlansUpdated", refreshPlans);
    };
  }, []);

  // Scroll to registration when it becomes visible.
  useEffect(() => {
    if (showRegistration) {
      document.getElementById("registration")?.scrollIntoView({
        behavior: "smooth",
      });
    }
  }, [showRegistration]);

  const chosenPlan = useMemo(
    () => plans.find((plan) => plan.id === form.plan),
    [plans, form.plan]
  );

  function updateForm(event) {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));

    setError("");
  }

  function openRegistration(plan = null) {
    if (plan) {
      setForm((previous) => ({
        ...previous,
        plan: plan.id,
      }));
    }

    setError("");
    setShowRegistration(true);
  }

  function closeRegistration() {
    setShowRegistration(false);

    document.getElementById("plans")?.scrollIntoView({
      behavior: "smooth",
    });
  }

  function submitApplication(event) {
    event.preventDefault();
    setError("");

    if (
      !form.fullName.trim() ||
      !form.phone.trim() ||
      !form.email.trim() ||
      !form.sex ||
      !form.age ||
      !form.plan
    ) {
      setError("Please complete all fields before submitting.");
      return;
    }

    const age = Number(form.age);

    if (
      !Number.isInteger(age) ||
      age < 13 ||
      age > 100
    ) {
      setError("Please enter a valid age.");
      return;
    }

    if (!chosenPlan) {
      setError("Please select a membership plan.");
      return;
    }

    const application = {
      id: `MOVIQ-${Date.now()}`,
      fullName: form.fullName.trim(),
      phone: form.phone.trim(),
      email: form.email.trim(),
      sex: form.sex,
      age,
      planId: chosenPlan.id,
      planName: chosenPlan.name,
      planPrice: chosenPlan.price,
      planDuration: chosenPlan.duration,
      status: "Pending",
      submittedAt: new Date().toISOString(),
    };

    try {
      const existing = JSON.parse(
        localStorage.getItem(APPLICATION_STORAGE_KEY) || "[]"
      );

      const applications = Array.isArray(existing)
        ? existing
        : [];

      applications.push(application);

      localStorage.setItem(
        APPLICATION_STORAGE_KEY,
        JSON.stringify(applications)
      );

      window.dispatchEvent(
        new Event("moviqApplicationsUpdated")
      );

      setSubmitted(true);

      setForm({
        fullName: "",
        phone: "",
        email: "",
        sex: "",
        age: "",
        plan: "",
      });
    } catch (storageError) {
      console.error(
        "Could not save application:",
        storageError
      );

      setError(
        "Your application could not be saved. Please try again."
      );
    }
  }

  // SUCCESS SCREEN
  if (submitted) {
    return (
      <main className="moviq-success-page">
        <div className="moviq-success-card">
          <div className="moviq-success-icon">✓</div>

          <p className="moviq-eyebrow">
            MOVIQ GYM & FITNESS
          </p>

          <h1>Registration Submitted!</h1>

          <p>
            You have successfully submitted your registration.
            Our administration team will review your application.
          </p>

          <div className="moviq-pending-note">
            Your application is currently{" "}
            <strong>Pending Approval</strong>.
            You can proceed with payment after approval.
          </div>

          <button
            className="moviq-primary-button"
            type="button"
            onClick={() => {
              setSubmitted(false);
              setShowRegistration(false);
            }}
          >
            Back to MOVIQ
          </button>
        </div>
      </main>
    );
  }

  return (
    <div className="moviq-public">

      {/* HEADER */}
      <header className="moviq-public-header">
        <a className="moviq-brand" href="#home">
          <img
            src="/moviq-logo.png"
            alt="MOVIQ logo"
            onError={(event) => {
              event.currentTarget.style.display = "none";
            }}
          />

          <span>MOVIQ</span>
        </a>

        <nav className="moviq-nav">
          <a href="#home">Home</a>
          <a href="#about">About</a>
          <a href="#plans">Membership</a>
        </nav>

        <button
          className="moviq-admin-button"
          type="button"
          onClick={onAdminLogin}
        >
          ← Back
        </button>
      </header>

      <main>

        {/* HERO SECTION */}
        <section className="moviq-hero" id="home">
          <div className="moviq-hero-content">
            <p className="moviq-eyebrow">
              WELCOME TO MOVIQ GYM
            </p>

            <h1>
              MOVE SMARTER.
              <br />
              <span>GROW STRONGER.</span>
            </h1>

            <p>
              Build your strength, improve your fitness,
              and make progress with MOVIQ.
            </p>

            <button
              className="moviq-primary-button"
              type="button"
              onClick={() => openRegistration()}
            >
              Become a Member
            </button>
          </div>
        </section>

        {/* ABOUT AND LOCATION */}
        <section className="moviq-about" id="about">
          <div>
            <p className="moviq-eyebrow">
              ABOUT OUR GYM
            </p>

            <h2>Your fitness journey starts here.</h2>

            <p>
              MOVIQ is a fitness space designed to help you
              stay active, build strength, and work toward
              your goals. Join our community and take your
              next step.
            </p>
          </div>

      <div className="moviq-location-card">
  <div className="moviq-location-icon">📍</div>

  <div className="moviq-location-info">
    <h3>Addis Ababa, Figa</h3>
    <p>1:00 AM – 3:00 PM</p>
    <span className="moviq-location-hint">
      Open daily
    </span>
</div>
            <span className="moviq-location-icon">
              ⌖
            </span>

            <div>
             

              <span className="moviq-location-hint">
              </span>
            </div>
          </div>
        </section>

        {/* MEMBERSHIP PLANS */}
        <section className="moviq-plans-section" id="plans">
          <div className="moviq-section-heading">
            <p className="moviq-eyebrow">
              MEMBERSHIP OPTIONS
            </p>

            <h2>Choose your plan</h2>

            <p>
              Find the membership that works for you.
            </p>
          </div>

          <div className="moviq-plans-grid">
            {plans.map((plan) => (
              <article
                className={`moviq-plan-card ${
                  plan.popular ? "moviq-plan-popular" : ""
                }`}
                key={plan.id}
              >
                {plan.popular && (
                  <span className="moviq-popular-label">
                    POPULAR
                  </span>
                )}

                <h3>{plan.name}</h3>

                <div className="moviq-plan-price">
                  {formatPrice(plan.price)}
                </div>

                <p className="moviq-plan-duration">
                  / {plan.duration}
                </p>

                <ul>
                  {plan.features.map((feature, index) => (
                    <li key={`${plan.id}-${index}`}>
                      {feature}
                    </li>
                  ))}
                </ul>

                <button
                  className="moviq-details-button"
                  type="button"
                  onClick={() => setDetailsPlan(plan)}
                >
                  View Details
                </button>

                <button
                  className="moviq-choose-button"
                  type="button"
                  onClick={() => openRegistration(plan)}
                >
                  Choose Plan
                </button>
              </article>
            ))}
          </div>
        </section>

        {/* REGISTRATION - ONLY VISIBLE AFTER CLICK */}
        {showRegistration && (
          <section
            className="moviq-registration-section"
            id="registration"
          >
            <div className="moviq-registration-intro">
              <button
                type="button"
                className="moviq-details-button"
                onClick={closeRegistration}
              >
                ← Back to Membership Plans
              </button>

              <p className="moviq-eyebrow">
                JOIN MOVIQ
              </p>

              <h2>
                Start your membership application.
              </h2>

              <p>
                Complete the form. Our team will review your
                application before you proceed to payment.
              </p>

              {chosenPlan && (
                <div className="moviq-selected-plan">
                  <span>Selected membership</span>

                  <strong>{chosenPlan.name}</strong>

                  <b>
                    {formatPrice(chosenPlan.price)} /{" "}
                    {chosenPlan.duration}
                  </b>
                </div>
              )}
            </div>

            <form
              className="moviq-registration-form"
              onSubmit={submitApplication}
            >
              <h3>Member Registration</h3>

              <p className="moviq-form-subtitle">
                Enter your information below.
              </p>

              <label htmlFor="fullName">
                Full Name
              </label>

              <input
                id="fullName"
                name="fullName"
                value={form.fullName}
                onChange={updateForm}
                placeholder="Enter your full name"
                autoComplete="name"
                required
              />

              <div className="moviq-form-row">
                <div>
                  <label htmlFor="phone">
                    Phone Number
                  </label>

                  <input
                    id="phone"
                    name="phone"
                    value={form.phone}
                    onChange={updateForm}
                    placeholder="Phone number"
                    autoComplete="tel"
                    required
                  />
                </div>

                <div>
                  <label htmlFor="age">
                    Age
                  </label>

                  <input
                    id="age"
                    name="age"
                    type="number"
                    min="13"
                    max="100"
                    value={form.age}
                    onChange={updateForm}
                    placeholder="Age"
                    required
                  />
                </div>
              </div>

              <label htmlFor="email">
                Email Address
              </label>

              <input
                id="email"
                name="email"
                type="email"
                value={form.email}
                onChange={updateForm}
                placeholder="Enter your email"
                autoComplete="email"
                required
              />

              <div className="moviq-form-row">
                <div>
                  <label htmlFor="sex">
                    Sex
                  </label>

                  <select
                    id="sex"
                    name="sex"
                    value={form.sex}
                    onChange={updateForm}
                    required
                  >
                    <option value="">
                      Select
                    </option>

                    <option value="Male">
                      Male
                    </option>

                    <option value="Female">
                      Female
                    </option>
                  </select>
                </div>

                <div>
                  <label htmlFor="plan">
                    Membership Plan
                  </label>

                  <select
                    id="plan"
                    name="plan"
                    value={form.plan}
                    onChange={updateForm}
                    required
                  >
                    <option value="">
                      Choose plan
                    </option>

                    {plans.map((plan) => (
                      <option
                        key={plan.id}
                        value={plan.id}
                      >
                        {plan.name} - {formatPrice(plan.price)}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {error && (
                <p className="moviq-form-error">
                  {error}
                </p>
              )}

              <button
                className="moviq-submit-button"
                type="submit"
              >
                Submit Registration
              </button>

              <p className="moviq-form-footnote">
                Your application must be approved by MOVIQ
                administration before payment.
              </p>
            </form>
          </section>
        )}
      </main>

      {/* FOOTER */}
      <footer className="moviq-footer">
        <strong>MOVIQ</strong>

        <span>
          MOVE SMARTER. GROW STRONGER.
        </span>

        <span>
          © {new Date().getFullYear()} MOVIQ Gym & Fitness
        </span>
      </footer>

      {/* MEMBERSHIP DETAILS MODAL */}
      {detailsPlan && (
        <div
          className="moviq-modal-overlay"
          onClick={() => setDetailsPlan(null)}
          role="presentation"
        >
          <div
            className="moviq-details-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="moviq-modal-title"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              className="moviq-modal-close"
              type="button"
              onClick={() => setDetailsPlan(null)}
              aria-label="Close details"
            >
              ×
            </button>

            <p className="moviq-eyebrow">
              MEMBERSHIP DETAILS
            </p>

            <h2 id="moviq-modal-title">
              {detailsPlan.name} Plan
            </h2>

            <div className="moviq-modal-price">
              {formatPrice(detailsPlan.price)}

              <small>
                / {detailsPlan.duration}
              </small>
            </div>

            <ul>
              {detailsPlan.features.map((feature, index) => (
                <li key={`${detailsPlan.id}-detail-${index}`}>
                  {feature}
                </li>
              ))}
            </ul>

            <button
              className="moviq-submit-button"
              type="button"
              onClick={() => {
                const plan = detailsPlan;
                setDetailsPlan(null);
                openRegistration(plan);
              }}
            >
              Choose This Plan
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
