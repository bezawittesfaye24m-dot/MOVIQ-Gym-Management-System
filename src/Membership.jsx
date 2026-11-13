import { useEffect, useMemo, useState } from "react";
import {
  Crown,
  Users,
  CalendarClock,
  Wallet,
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  RefreshCw,
  Eye,
  CheckCircle,
  Clock,
  AlertCircle,
  ChevronDown,
} from "lucide-react";
import { initialPayments } from "./Payment";
import { logActivity } from "./activity";
import "./Membership.css";

const PLANS_KEY = "moviqMembershipPlans";
const SUBSCRIPTIONS_KEY = "moviqSubscriptions";
const PAYMENT_STORAGE_KEY = "moviqPayments";

const PLAN_NAME_OPTIONS = ["Basic", "Standard", "Premium", "VIP"];

const BENEFIT_OPTIONS = [
  "Gym Access",
  "Locker Access",
  "Cardio Training",
  "Strength Training",
  "Group Fitness Classes",
  "Unlimited Classes",
  "Personal Training",
  "Nutrition Consultation",
  "Swimming Pool Access",
  "Sauna Access",
  "Fitness Assessment",
  "Guest Access",
];

const defaultPlans = [
  {
    id: 1,
    name: "Basic",
    price: 1000,
    duration: 1,
    benefits: ["Gym Access", "Locker Access"],
  },
  {
    id: 2,
    name: "Standard",
    price: 1500,
    duration: 1,
    benefits: [
      "Gym Access",
      "Group Fitness Classes",
      "Personal Training",
    ],
  },
  {
    id: 3,
    name: "Premium",
    price: 2000,
    duration: 1,
    benefits: [
      "All Standard Benefits",
      "Unlimited Classes",
    ],
  },
];

const readStorage = (key, fallback) => {
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    return Array.isArray(saved) ? saved : fallback;
  } catch {
    return fallback;
  }
};

const getMemberName = (member) =>
  member?.name ||
  member?.fullName ||
  `${member?.firstName || ""} ${member?.lastName || ""}`.trim() ||
  "Unnamed Member";

const today = () => {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const convertToISODate = (value) => {
  if (!value) return "";

  let date;

  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    date = new Date(`${value}T12:00:00`);
  } else {
    date = new Date(value);
  }

  if (Number.isNaN(date.getTime())) return "";

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const addMonths = (dateString, months) => {
  const date = new Date(`${dateString}T12:00:00`);

  if (Number.isNaN(date.getTime())) return today();

  const originalDay = date.getDate();

  date.setDate(1);
  date.setMonth(date.getMonth() + Number(months));

  const lastDay = new Date(
    date.getFullYear(),
    date.getMonth() + 1,
    0
  ).getDate();

  date.setDate(Math.min(originalDay, lastDay));

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const getStatus = (subscription) => {
  if (subscription.status === "Inactive") {
    return "Inactive";
  }

  if (subscription.status === "Pending") {
    return "Pending";
  }

  if (subscription.paymentStatus === "Pending") {
    return "Pending";
  }

  return subscription.expiryDate < today()
    ? "Expired"
    : "Active";
};
// Resolve benefits inherited by Premium from Standard.
const getResolvedBenefits = (plan, allPlans) => {
  if (!plan || !Array.isArray(plan.benefits)) return [];

  const standardPlan = allPlans.find(
    (item) => item.name.toLowerCase() === "standard"
  );

  let benefits = [...plan.benefits];

  if (
    plan.name.toLowerCase() === "premium" &&
    benefits.includes("All Standard Benefits")
  ) {
    benefits = benefits.filter(
      (benefit) => benefit !== "All Standard Benefits"
    );

    benefits = [
      ...(standardPlan?.benefits || []),
      ...benefits,
    ];
  }

  return [
    ...new Set(
      benefits.map((benefit) =>
        benefit === "Group Classes"
          ? "Group Fitness Classes"
          : benefit
      )
    ),
  ];
};
export default function Membership({
  members = [],
  setMembers,
}) {
  const [plans, setPlans] = useState(() =>
    readStorage(PLANS_KEY, defaultPlans)
  );

  const [subscriptions, setSubscriptions] = useState(() =>
    readStorage(SUBSCRIPTIONS_KEY, [])
  );

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const [planModal, setPlanModal] = useState(false);
  const [subscriptionModal, setSubscriptionModal] = useState(false);
  const [detailsModal, setDetailsModal] = useState(null);
  const [editingPlan, setEditingPlan] = useState(null);

  const emptyPlan = {
    name: "",
    price: "",
    duration: "1",
    benefits: [],
  };

  const emptySubscription = {
    memberId: "",
    planId: "",
    startDate: today(),
    status: "Pending",
  };

  const [planForm, setPlanForm] = useState(emptyPlan);
  const [customBenefit, setCustomBenefit] = useState("");

  const [subscriptionForm, setSubscriptionForm] = useState(
    emptySubscription
  );

  // SAVE PLANS
  useEffect(() => {
    localStorage.setItem(PLANS_KEY, JSON.stringify(plans));
  }, [plans]);

  // SAVE SUBSCRIPTIONS
  useEffect(() => {
    localStorage.setItem(
      SUBSCRIPTIONS_KEY,
      JSON.stringify(subscriptions)
    );
  }, [subscriptions]);

  // CLEAN UP ORPHANED PENDING MEMBERSHIP PAYMENTS
  useEffect(() => {
    const savedPayments = localStorage.getItem(
      PAYMENT_STORAGE_KEY
    );

    if (savedPayments === null) return;

    let currentPayments;

    try {
      currentPayments = JSON.parse(savedPayments);
    } catch {
      return;
    }

    if (!Array.isArray(currentPayments)) return;

    const subscriptionIds = new Set(
      subscriptions.map((item) => String(item.id))
    );

    const updatedPayments = currentPayments.filter((payment) => {
      const isPendingMembership =
        payment.paymentType === "Membership" &&
        payment.status === "Pending" &&
        payment.subscriptionId !== undefined &&
        payment.subscriptionId !== null;

      if (!isPendingMembership) return true;

      return subscriptionIds.has(
        String(payment.subscriptionId)
      );
    });

    if (updatedPayments.length !== currentPayments.length) {
      localStorage.setItem(
        PAYMENT_STORAGE_KEY,
        JSON.stringify(updatedPayments)
      );

      window.dispatchEvent(
        new CustomEvent("moviqPaymentsUpdated", {
          detail: updatedPayments,
        })
      );
    }
  }, [subscriptions]);

  
 // AUTOMATICALLY IMPORT NEW MEMBERS' PLANS
useEffect(() => {
  if (!members.length || !plans.length) return;

  setSubscriptions((current) => {
    const existingMemberIds = new Set(
      current.map((item) => String(item.memberId))
    );

    const importedSubscriptions = members.flatMap((member) => {
      if (!member.plan) return [];

      if (existingMemberIds.has(String(member.id))) {
        return [];
      }

      const plan = plans.find(
        (item) =>
          item.name.toLowerCase() ===
          String(member.plan).toLowerCase()
      );

      if (!plan) return [];

      const startDate =
        convertToISODate(member.startDate) || today();

      const expiryDate =
        convertToISODate(member.expiryDate) ||
        addMonths(startDate, plan.duration);

      const isPending =
        String(member.status).toLowerCase() === "pending";

      return [
        {
          id: `imported-${member.id}`,
          memberId: member.id,
          memberName: getMemberName(member),
          planId: plan.id,
          planName: plan.name,
          planPrice: Number(plan.price),
          planDuration: Number(plan.duration),
          benefits: getResolvedBenefits(plan, plans),
          startDate,
          expiryDate,
          status: isPending ? "Pending" : "Active",
          ...(isPending ? { paymentStatus: "Pending" } : {}),
        },
      ];
    });

    if (importedSubscriptions.length === 0) {
      return current;
    }

    return [...current, ...importedSubscriptions];
  });
}, [members, plans]);

  // CREATE A MEMBERSHIP PAYMENT RECORD
  const createMembershipPayment = (
    subscription,
    paymentStatus = "Pending"
  ) => {
    let currentPayments = [];

    try {
      const savedPayments = localStorage.getItem(
        PAYMENT_STORAGE_KEY
      );

      currentPayments =
        savedPayments === null
          ? initialPayments
          : JSON.parse(savedPayments);

      if (!Array.isArray(currentPayments)) {
        currentPayments = initialPayments;
      }
    } catch {
      currentPayments = initialPayments;
    }

    const paidAt =
      paymentStatus === "Paid"
        ? new Date().toISOString()
        : undefined;

    const payment = {
      id: `MOV-MEM-${subscription.id}`,
      memberId: subscription.memberId,
      subscriptionId: subscription.id,
      paymentType: "Membership",
      memberName: subscription.memberName,
      plan: subscription.planName,
      workouts: [subscription.planName],
      trainers: [],
      duration: Number(subscription.planDuration || 1),
      workoutAmount: Number(subscription.planPrice || 0),
      trainerAmount: 0,
      amount: Number(subscription.planPrice || 0),
      date: today(),
      method:
        paymentStatus === "Paid"
          ? "Recorded at Assignment"
          : "Awaiting Payment",
      status: paymentStatus,
      ...(paidAt ? { paidAt } : {}),
    };

    const updatedPayments = [
      payment,
      ...currentPayments.filter(
        (item) =>
          String(item.subscriptionId) !==
          String(subscription.id)
      ),
    ];

    localStorage.setItem(
      PAYMENT_STORAGE_KEY,
      JSON.stringify(updatedPayments)
    );

    window.dispatchEvent(
      new CustomEvent("moviqPaymentsUpdated", {
        detail: updatedPayments,
      })
    );

    // RECORD ONLY MEMBERSHIP PAYMENTS THAT ARE ACTUALLY PAID.
    if (paymentStatus === "Paid") {
      logActivity({
        type: "payment",
        action: `Membership payment received: Br. ${Number(
          payment.amount
        ).toLocaleString()} — ${payment.memberName}`,
      });
    }
  };
// CHANGE MEMBERSHIP STATUS
const handleSubscriptionStatusChange = (
  subscriptionId,
  newStatus
) => {
  const selectedSubscription = subscriptions.find(
    (item) => String(item.id) === String(subscriptionId)
  );

  if (!selectedSubscription) return;

  setSubscriptions((current) =>
    current.map((item) =>
      String(item.id) === String(subscriptionId)
        ? { ...item, status: newStatus }
        : item
    )
  );

  setMembers((current) =>
    current.map((member) =>
      String(member.id) ===
      String(selectedSubscription.memberId)
        ? {
            ...member,
            status: newStatus.toLowerCase(),
          }
        : member
    )
  );

  logActivity({
    type: "membership",
    action: `${selectedSubscription.memberName}'s membership status changed to ${newStatus}`,
  });
};
  // PREPARE SUBSCRIPTION TABLE DATA
  const subscriptionRows = useMemo(() => {
    return subscriptions.map((subscription) => {
      const member = members.find(
        (item) =>
          String(item.id) === String(subscription.memberId)
      );

      const plan = plans.find(
        (item) =>
          String(item.id) === String(subscription.planId)
      );

      return {
        ...subscription,
        memberName:
          subscription.memberName || getMemberName(member),
        planName:
          plan?.name ||
          subscription.planName ||
          "Deleted Plan",
        planPrice:
          plan?.price ?? subscription.planPrice ?? 0,
        benefits:
          Array.isArray(subscription.benefits)
            ? subscription.benefits
            : getResolvedBenefits(plan, plans),
        status: getStatus(subscription),
      };
    });
  }, [subscriptions, members, plans]);

  // SUMMARY STATISTICS
  const totalMembersWithPlans = new Set(
    subscriptionRows.map((item) => String(item.memberId))
  ).size;

  const activeCount = subscriptionRows.filter(
    (item) => item.status === "Active"
  ).length;

  const expiredCount = subscriptionRows.filter(
    (item) => item.status === "Expired"
  ).length;

  const pendingCount = subscriptionRows.filter(
    (item) => item.status === "Pending"
  ).length;

  const expiringCount = subscriptionRows.filter((item) => {
    if (item.status !== "Active") return false;

    const days = Math.ceil(
      (
        new Date(`${item.expiryDate}T00:00:00`) -
        new Date(`${today()}T00:00:00`)
      ) / 86400000
    );

    return days >= 0 && days <= 30;
  }).length;

  const totalRevenue = subscriptions.reduce(
    (sum, item) =>
      sum + Number(item.planPrice || 0),
    0
  );

  // SEARCH AND FILTER
  const filteredSubscriptions = subscriptionRows.filter((item) => {
    const matchesSearch =
      item.memberName
        .toLowerCase()
        .includes(search.toLowerCase()) ||
      item.planName
        .toLowerCase()
        .includes(search.toLowerCase());

    const matchesStatus =
      statusFilter === "All" ||
      item.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  // ADD PLAN
  const openAddPlan = () => {
    setEditingPlan(null);
    setPlanForm(emptyPlan);
    setCustomBenefit("");
    setPlanModal(true);
  };

  // EDIT PLAN
  const openEditPlan = (plan) => {
    setEditingPlan(plan);

    setPlanForm({
      name: plan.name,
      price: String(plan.price),
      duration: String(plan.duration),
      benefits: Array.isArray(plan.benefits)
        ? [...plan.benefits]
        : [],
    });

    setCustomBenefit("");
    setPlanModal(true);
  };

  // SELECT OR UNSELECT A BENEFIT
  const toggleBenefit = (benefit) => {
    setPlanForm((current) => ({
      ...current,
      benefits: current.benefits.includes(benefit)
        ? current.benefits.filter((item) => item !== benefit)
        : [...current.benefits, benefit],
    }));
  };

  // ADD A CUSTOM BENEFIT
  const addCustomBenefit = () => {
    const benefit = customBenefit.trim();

    if (!benefit) return;

    if (
      planForm.benefits.some(
        (item) => item.toLowerCase() === benefit.toLowerCase()
      )
    ) {
      alert("This benefit has already been added.");
      return;
    }

    setPlanForm((current) => ({
      ...current,
      benefits: [...current.benefits, benefit],
    }));

    setCustomBenefit("");
  };

  // SAVE PLAN
  const savePlan = (event) => {
    event.preventDefault();

    const newPlan = {
      id: editingPlan?.id || Date.now(),
      name: planForm.name.trim(),
      price: Number(planForm.price),
      duration: Number(planForm.duration),
      benefits: planForm.benefits,
    };

    if (
      !newPlan.name ||
      newPlan.price <= 0 ||
      !newPlan.duration
    ) {
      alert(
        "Please enter a valid plan name, price and duration."
      );
      return;
    }

    const duplicatePlan = plans.some(
      (item) =>
        item.name.toLowerCase() === newPlan.name.toLowerCase() &&
        String(item.id) !== String(editingPlan?.id)
    );

    if (duplicatePlan) {
      alert(
        "This membership plan already exists. Please choose another plan name."
      );
      return;
    }

    setPlans((current) =>
      editingPlan
        ? current.map((item) =>
            item.id === editingPlan.id ? newPlan : item
          )
        : [...current, newPlan]
    );

    setPlanModal(false);
    setPlanForm(emptyPlan);
    setCustomBenefit("");
  };

  // DELETE PLAN
  const deletePlan = (plan) => {
    const inUse = subscriptions.some(
      (item) =>
        String(item.planId) === String(plan.id)
    );

    const message = inUse
      ? "This plan is assigned to subscriptions. Delete it anyway?"
      : "Are you sure you want to delete this plan?";

    if (!window.confirm(message)) return;

    setPlans((current) =>
      current.filter((item) => item.id !== plan.id)
    );
  };

  // OPEN ASSIGN SUBSCRIPTION
  const openSubscription = () => {
    if (!members.length) {
      alert(
        "There are no members available. Add a member first."
      );
      return;
    }

    if (!plans.length) {
      alert("Please create a membership plan first.");
      return;
    }

    setSubscriptionForm({
      ...emptySubscription,
      startDate: today(),
    });

    setSubscriptionModal(true);
  };

  // ASSIGN SUBSCRIPTION AND CREATE PAYMENT
  const saveSubscription = (event) => {
    event.preventDefault();

    const member = members.find(
      (item) =>
        String(item.id) ===
        String(subscriptionForm.memberId)
    );

    const plan = plans.find(
      (item) =>
        String(item.id) ===
        String(subscriptionForm.planId)
    );

    if (!member || !plan) {
      alert("Please select a member and a plan.");
      return;
    }

    const existing = subscriptions.find(
      (item) =>
        String(item.memberId) === String(member.id) &&
        getStatus(item) === "Active"
    );

    if (existing) {
      if (
        !window.confirm(
          "This member already has an active membership. Add another subscription?"
        )
      ) {
        return;
      }
    }

    const startDate = subscriptionForm.startDate;

    const paymentStatus =
      subscriptionForm.status === "Paid"
        ? "Paid"
        : "Pending";

    const newSubscription = {
      id: Date.now(),
      memberId: member.id,
      memberName: getMemberName(member),
      planId: plan.id,
      planName: plan.name,
      planPrice: Number(plan.price),
      planDuration: Number(plan.duration),
      benefits: getResolvedBenefits(plan, plans),
      startDate,
      expiryDate: addMonths(startDate, plan.duration),
      status: paymentStatus === "Paid" ? "Active" : "Pending",
      paymentStatus,
    };

    setSubscriptions((current) => [
      newSubscription,
      ...current,
    ]);

    createMembershipPayment(newSubscription, paymentStatus);

    setSubscriptionModal(false);

    alert(
      paymentStatus === "Paid"
        ? "Membership assigned and payment recorded!"
        : "Membership assigned! A pending payment has been created."
    );
  };

  // RENEW SUBSCRIPTION
  const renewSubscription = (subscription) => {
    const plan = plans.find(
      (item) =>
        String(item.id) === String(subscription.planId)
    );

    if (!plan) {
      alert(
        "The original plan is no longer available. Please assign a new plan."
      );
      return;
    }

    const startDate =
      subscription.expiryDate >= today()
        ? subscription.expiryDate
        : today();

    const newSubscription = {
      ...subscription,
      id: Date.now(),
      startDate,
      expiryDate: addMonths(startDate, plan.duration),
      planPrice: Number(plan.price),
      planDuration: Number(plan.duration),
      benefits: getResolvedBenefits(plan, plans),
      status: "Pending",
      paymentStatus: "Pending",
    };

    setSubscriptions((current) => [
      newSubscription,
      ...current,
    ]);

    createMembershipPayment(newSubscription, "Pending");

    alert(
      "Membership renewal created! Please confirm the payment in the Payments page."
    );
  };

  // DELETE SUBSCRIPTION AND ITS MATCHING PENDING PAYMENT
  const deleteSubscription = (subscription) => {
    const matchingPayment = (() => {
      try {
        const savedPayments = localStorage.getItem(
          PAYMENT_STORAGE_KEY
        );

        const payments =
          savedPayments === null
            ? initialPayments
            : JSON.parse(savedPayments);

        if (!Array.isArray(payments)) return null;

        return payments.find(
          (payment) =>
            payment.paymentType === "Membership" &&
            String(payment.subscriptionId) ===
              String(subscription.id) &&
            payment.status === "Pending"
        );
      } catch {
        return null;
      }
    })();

    const message = matchingPayment
      ? "Delete this subscription and its matching Pending membership payment?"
      : "Delete this subscription record? Any Paid payment record will remain in Payment History.";

    if (!window.confirm(message)) return;

    const updatedSubscriptions = subscriptions.filter(
      (item) =>
        String(item.id) !== String(subscription.id)
    );

    setSubscriptions(updatedSubscriptions);

    localStorage.setItem(
      SUBSCRIPTIONS_KEY,
      JSON.stringify(updatedSubscriptions)
    );

    try {
      const savedPayments = localStorage.getItem(
        PAYMENT_STORAGE_KEY
      );

      const currentPayments =
        savedPayments === null
          ? initialPayments
          : JSON.parse(savedPayments);

      if (Array.isArray(currentPayments)) {
        const updatedPayments = currentPayments.filter(
          (payment) => {
            const isMatchingPendingMembership =
              payment.paymentType === "Membership" &&
              String(payment.subscriptionId) ===
                String(subscription.id) &&
              payment.status === "Pending";

            return !isMatchingPendingMembership;
          }
        );

        localStorage.setItem(
          PAYMENT_STORAGE_KEY,
          JSON.stringify(updatedPayments)
        );

        window.dispatchEvent(
          new CustomEvent("moviqPaymentsUpdated", {
            detail: updatedPayments,
          })
        );
      }
    } catch (error) {
      console.error(
        "Could not update membership payment history:",
        error
      );

      alert(
        "The subscription was deleted, but its payment history could not be updated. Please check the Payments page."
      );
    }

    setDetailsModal(null);
  };

  // FORMAT DATE
  const formatDate = (value) => {
    if (!value) return "—";

    return new Date(`${value}T12:00:00`).toLocaleDateString(
      "en-GB",
      {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }
    );
  };

  // FORMAT MONEY
  const formatMoney = (amount) =>
    `Br. ${Number(amount || 0).toLocaleString()}`;

  return (
    <div className="membership-page">

      {/* PAGE HEADING */}
      <div className="membership-heading">
        <div className="membership-title">
          <Crown size={38} />

          <div>
            <h1>
              <span style={{ color: "#FFFFFF" }}>
                Membership{" "}
              </span>
              <span style={{ color: "#A9EF26" }}>
                Management
              </span>
            </h1>

            <p>
              Manage gym membership plans and track subscriptions.
            </p>
          </div>
        </div>

        <button
          className="membership-primary-btn"
          onClick={openAddPlan}
        >
          <Plus size={18} /> Add New Plan
        </button>
      </div>

      {/* SUMMARY CARDS */}
      <div className="membership-stats">

        <div className="membership-stat-card">
          <Users />
          <div>
            <span>Total Members with Plans</span>
            <strong>{totalMembersWithPlans}</strong>
          </div>
        </div>

        <div className="membership-stat-card">
          <Crown />
          <div>
            <span>Active Memberships</span>
            <strong>{activeCount}</strong>
          </div>
        </div>

        <div className="membership-stat-card">
          <CalendarClock />
          <div>
            <span>Expiring Soon (30 Days)</span>
            <strong>{expiringCount}</strong>
          </div>
        </div>

        <div className="membership-stat-card">
          <Wallet />
          <div>
            <span>Recorded Plan Value</span>
            <strong>{formatMoney(totalRevenue)}</strong>
          </div>
        </div>

      </div>

      {/* MEMBERSHIP PLANS */}
      <section className="membership-plans-section">

        <div className="membership-section-heading">
          <h2 style={{ color: "#A9EF26" }}>
            <Crown size={21} /> Membership Plans
          </h2>

          <span>{plans.length} plans</span>
        </div>

        <div className="membership-plan-grid">

          {plans.map((plan, index) => (
            <div
              className={`membership-plan-card ${
                index === 1 ? "popular-plan" : ""
              }`}
              key={plan.id}
            >
              {index === 1 && (
                <span className="popular-label">
                  Popular
                </span>
              )}

              <Crown
                className="plan-crown"
                size={32}
              />

              <h3>{plan.name}</h3>

              <div className="plan-price">
                {formatMoney(plan.price)}
                <small>
                  / {plan.duration} month(s)
                </small>
              </div>

              <ul>
                {plan.benefits.map((benefit, i) => (
                  <li key={i}>
                    <CheckCircle size={15} />
                    {benefit}
                  </li>
                ))}
              </ul>

              <div className="plan-actions">
                <button onClick={() => openEditPlan(plan)}>
                  <Pencil size={15} /> Edit
                </button>

                <button
                  className="delete-plan-btn"
                  onClick={() => deletePlan(plan)}
                  title="Delete plan"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))}

          {!plans.length && (
            <p className="membership-empty">
              No plans yet. Add your first membership plan.
            </p>
          )}

        </div>
      </section>

      {/* MEMBER SUBSCRIPTIONS */}
      <section className="membership-subscriptions-section">

        <div className="membership-section-heading subscription-heading">
          <h2 style={{ color: "#A9EF26" }}>
            <Users size={21} /> Member Subscriptions
          </h2>

          <button
            className="membership-primary-btn"
            onClick={openSubscription}
          >
            <Plus size={17} /> Assign Plan
          </button>
        </div>

        <div className="membership-table-tools">

          <div className="membership-search">
            <Search size={17} />

            <input
              value={search}
              onChange={(event) =>
                setSearch(event.target.value)
              }
              placeholder="Search members or plans..."
            />
          </div>

          <select
            value={statusFilter}
            onChange={(event) =>
              setStatusFilter(event.target.value)
            }
          >
            <option value="All">All Status</option>
            <option value="Active">Active</option>
            <option value="Expired">Expired</option>
            <option value="Pending">Pending</option>
          </select>

        </div>

        <div className="membership-table-wrap">
          <table className="membership-table">

            <thead>
              <tr>
                <th>Member</th>
                <th>Plan</th>
                <th>Start Date</th>
                <th>Expiry Date</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>

              {filteredSubscriptions.map((item) => (
                <tr key={item.id}>

                  <td>{item.memberName}</td>
                  <td>{item.planName}</td>
                  <td>{formatDate(item.startDate)}</td>
                  <td>{formatDate(item.expiryDate)}</td>

                 <td>
  <select
    className={`membership-status ${item.status.toLowerCase()}`}
    value={item.status}
    onChange={(event) =>
      handleSubscriptionStatusChange(
        item.id,
        event.target.value
      )
    }
    disabled={item.status === "Expired"}
  >
    <option value="Pending">Pending</option>
    <option value="Active">Active</option>
    <option value="Inactive">Inactive</option>
  </select>
</td>
                  <td>
                    <div className="membership-row-actions">

                      <button
                        onClick={() => setDetailsModal(item)}
                        title="View details"
                      >
                        <Eye size={16} />
                      </button>

                      <button
                        onClick={() => renewSubscription(item)}
                        title="Renew membership"
                      >
                        <RefreshCw size={16} />
                      </button>

                      <button
                        onClick={() => deleteSubscription(item)}
                        title="Delete subscription"
                      >
                        <Trash2 size={16} />
                      </button>

                    </div>
                  </td>

                </tr>
              ))}

              {!filteredSubscriptions.length && (
                <tr>
                  <td
                    colSpan="6"
                    className="membership-empty"
                  >
                    No subscriptions found. Assign a plan to a member to get started.
                  </td>
                </tr>
              )}

            </tbody>
          </table>
        </div>

        <div className="membership-table-footer">
          <span>
            Showing {filteredSubscriptions.length} subscription(s)
          </span>

          <span>
            Active: {activeCount} · Expired: {expiredCount} · Pending: {pendingCount}
          </span>
        </div>

      </section>

      {/* ADD OR EDIT MEMBERSHIP PLAN MODAL */}
      {planModal && (
        <div
          className="membership-modal-overlay"
          onClick={() => setPlanModal(false)}
        >
          <form
            className="membership-modal"
            onSubmit={savePlan}
            onClick={(event) => event.stopPropagation()}
          >

            <div className="membership-modal-heading">
              <h2 style={{ color: "#A9EF26" }}>
                {editingPlan
                  ? "Edit Membership Plan"
                  : "Add Membership Plan"}
              </h2>

              <button
                type="button"
                onClick={() => setPlanModal(false)}
              >
                <X />
              </button>
            </div>

            <label>Plan Name</label>

            <select
              required
              value={planForm.name}
              onChange={(event) =>
                setPlanForm({
                  ...planForm,
                  name: event.target.value,
                })
              }
            >
              <option value="">Choose a plan name</option>

              {PLAN_NAME_OPTIONS.map((name) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}

              {!PLAN_NAME_OPTIONS.includes(planForm.name) &&
                planForm.name && (
                  <option value={planForm.name}>
                    {planForm.name}
                  </option>
                )}
            </select>

            <label>Price (ETB)</label>

            <input
              required
              min="1"
              type="number"
              value={planForm.price}
              onChange={(event) =>
                setPlanForm({
                  ...planForm,
                  price: event.target.value,
                })
              }
              placeholder="Enter plan price"
            />

            <label>Duration</label>

            <select
              value={planForm.duration}
              onChange={(event) =>
                setPlanForm({
                  ...planForm,
                  duration: event.target.value,
                })
              }
            >
              <option value="1">1 Month</option>
              <option value="3">3 Months</option>
              <option value="6">6 Months</option>
              <option value="12">12 Months</option>
            </select>

            {/* BENEFITS MULTI-SELECT */}
            <label>Benefits</label>

            <details
              style={{
                border: "1px solid #444",
                borderRadius: "8px",
                padding: "12px",
                marginBottom: "12px",
              }}
            >
              <summary
                style={{
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: "10px",
                }}
              >
                <span>
                  {planForm.benefits.length > 0
                    ? `${planForm.benefits.length} benefit(s) selected`
                    : "Choose membership benefits"}
                </span>
                <ChevronDown size={17} />
              </summary>

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr",
                  gap: "10px",
                  marginTop: "14px",
                }}
              >
                {BENEFIT_OPTIONS.map((benefit) => (
                  <label
                    key={benefit}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "9px",
                      cursor: "pointer",
                      fontWeight: "normal",
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={planForm.benefits.includes(benefit)}
                      onChange={() => toggleBenefit(benefit)}
                      style={{
                        accentColor: "#A9EF26",
                        width: "16px",
                        height: "16px",
                      }}
                    />
                    {benefit}
                  </label>
                ))}
              </div>
            </details>

            {/* SELECTED BENEFITS */}
            {planForm.benefits.length > 0 && (
              <div
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  gap: "7px",
                  marginBottom: "14px",
                }}
              >
                {planForm.benefits.map((benefit) => (
                  <span
                    key={benefit}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "6px",
                      padding: "6px 9px",
                      borderRadius: "6px",
                      background: "rgba(169, 239, 38, 0.12)",
                      color: "#A9EF26",
                      fontSize: "12px",
                    }}
                  >
                    {benefit}

                    <button
                      type="button"
                      onClick={() => toggleBenefit(benefit)}
                      style={{
                        border: "none",
                        background: "transparent",
                        color: "inherit",
                        cursor: "pointer",
                        padding: 0,
                        display: "flex",
                      }}
                      title={`Remove ${benefit}`}
                    >
                      <X size={13} />
                    </button>
                  </span>
                ))}
              </div>
            )}

            {/* CUSTOM BENEFIT */}
            <label>Add Custom Benefit</label>

            <div
              style={{
                display: "flex",
                gap: "8px",
                marginBottom: "14px",
              }}
            >
              <input
                type="text"
                value={customBenefit}
                onChange={(event) =>
                  setCustomBenefit(event.target.value)
                }
                placeholder="Enter another benefit"
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    event.preventDefault();
                    addCustomBenefit();
                  }
                }}
              />

              <button
                type="button"
                onClick={addCustomBenefit}
                className="membership-primary-btn"
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "5px",
                  whiteSpace: "nowrap",
                }}
              >
                <Plus size={16} />
                Add
              </button>
            </div>

            <div className="membership-modal-actions">

              <button
                type="button"
                className="membership-cancel-btn"
                onClick={() => setPlanModal(false)}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="membership-primary-btn"
              >
                {editingPlan ? "Save Changes" : "Create Plan"}
              </button>

            </div>
          </form>
        </div>
      )}

      {/* ASSIGN SUBSCRIPTION MODAL */}
      {subscriptionModal && (
        <div
          className="membership-modal-overlay"
          onClick={() => setSubscriptionModal(false)}
        >
          <form
            className="membership-modal"
            onSubmit={saveSubscription}
            onClick={(event) => event.stopPropagation()}
          >

            <div className="membership-modal-heading">
              <h2 style={{ color: "#A9EF26" }}>
                Assign Membership Plan
              </h2>

              <button
                type="button"
                onClick={() => setSubscriptionModal(false)}
              >
                <X />
              </button>
            </div>

            <label>Select Member</label>

            <select
              required
              value={subscriptionForm.memberId}
              onChange={(event) =>
                setSubscriptionForm({
                  ...subscriptionForm,
                  memberId: event.target.value,
                })
              }
            >
              <option value="">Choose a member</option>

              {members.map((member) => (
                <option
                  key={member.id}
                  value={member.id}
                >
                  {getMemberName(member)}
                </option>
              ))}
            </select>

            <label>Select Plan</label>

            <select
              required
              value={subscriptionForm.planId}
              onChange={(event) =>
                setSubscriptionForm({
                  ...subscriptionForm,
                  planId: event.target.value,
                })
              }
            >
              <option value="">Choose a plan</option>

              {plans.map((plan) => (
                <option
                  key={plan.id}
                  value={plan.id}
                >
                  {plan.name} — {formatMoney(plan.price)} / {plan.duration} month(s)
                </option>
              ))}
            </select>

            <label>Start Date</label>

            <input
              type="date"
              required
              value={subscriptionForm.startDate}
              onChange={(event) =>
                setSubscriptionForm({
                  ...subscriptionForm,
                  startDate: event.target.value,
                })
              }
            />

            <label>Payment Status</label>

            <select
              value={subscriptionForm.status}
              onChange={(event) =>
                setSubscriptionForm({
                  ...subscriptionForm,
                  status: event.target.value,
                })
              }
            >
              <option value="Pending">Pending</option>
              <option value="Paid">Paid</option>
            </select>

            <div className="membership-modal-actions">

              <button
                type="button"
                className="membership-cancel-btn"
                onClick={() => setSubscriptionModal(false)}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="membership-primary-btn"
              >
                Assign Plan
              </button>

            </div>
          </form>
        </div>
      )}

      {/* SUBSCRIPTION DETAILS MODAL */}
      {detailsModal && (
        <div
          className="membership-modal-overlay"
          onClick={() => setDetailsModal(null)}
        >
          <div
            className="membership-modal"
            onClick={(event) => event.stopPropagation()}
          >

            <div className="membership-modal-heading">
              <h2 style={{ color: "#A9EF26" }}>
                Subscription Details
              </h2>

              <button
                type="button"
                onClick={() => setDetailsModal(null)}
              >
                <X />
              </button>
            </div>

            <div className="membership-detail-list">

              <p>
                <span>Member</span>
                <strong>{detailsModal.memberName}</strong>
              </p>

              <p>
                <span>Plan</span>
                <strong>{detailsModal.planName}</strong>
              </p>

              <p>
                <span>Price</span>
                <strong>{formatMoney(detailsModal.planPrice)}</strong>
              </p>

              <p>
                <span>Start Date</span>
                <strong>{formatDate(detailsModal.startDate)}</strong>
              </p>

              <p>
                <span>Expiry Date</span>
                <strong>{formatDate(detailsModal.expiryDate)}</strong>
              </p>

              <p>
                <span>Status</span>
                <strong>{getStatus(detailsModal)}</strong>
              </p>

              <p>
                <span>Benefits</span>
                <strong>
                  {(detailsModal.benefits || []).join(", ") || "—"}
                </strong>
              </p>

            </div>

            <div className="membership-modal-actions">

              <button
                type="button"
                className="membership-cancel-btn"
                onClick={() => setDetailsModal(null)}
              >
                Close
              </button>

              <button
                type="button"
                className="membership-primary-btn"
                onClick={() => {
                  renewSubscription(detailsModal);
                  setDetailsModal(null);
                }}
              >
                <RefreshCw size={15} /> Renew
              </button>

            </div>
          </div>
        </div>
      )}

    </div>
  );
}
