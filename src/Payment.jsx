
import { useState, useEffect } from "react";
import {
  CreditCard,
  CalendarDays,
  CircleCheck,
  Clock3,
  Dumbbell,
  Flower2,
  Crown,
  History,
  Bell,
  Download,
  ArrowRight,
  Check,
  Building2,
  Banknote,
  Receipt,
  UserRound,
  Users,
  UserCheck
} from "lucide-react";
import { logActivity } from "./activity";
import "./Payment.css";

const TRAINER_FEE = 5000;
const PAYMENT_STORAGE_KEY = "moviqPayments";
const SUBSCRIPTIONS_STORAGE_KEY = "moviqSubscriptions";
const MEMBERSHIP_PLANS_KEY = "moviqMembershipPlans";

export const initialPayments = [
  {
    id: "MOV-1001",
    memberName: "Abel Mekonnen",
    plan: "Gym",
    workouts: ["Gym"],
    trainers: [],
    duration: 1,
    workoutAmount: 2500,
    trainerAmount: 0,
    amount: 2500,
    date: "2026-10-25",
    method: "Telebirr",
    status: "Paid"
  },
  {
    id: "MOV-1002",
    memberName: "Hana Tesfaye",
    plan: "Yoga",
    workouts: ["Yoga"],
    trainers: [],
    duration: 1,
    workoutAmount: 1500,
    trainerAmount: 0,
    amount: 1500,
    date: "2026-10-18",
    method: "CBE Birr",
    status: "Paid"
  },
  {
    id: "MOV-1003",
    memberName: "Dawit Bekele",
    plan: "Fitness Plus",
    workouts: ["Fitness Plus"],
    trainers: [],
    duration: 1,
    workoutAmount: 3500,
    trainerAmount: 0,
    amount: 3500,
    date: "2026-10-10",
    method: "Bank Transfer",
    status: "Paid"
  },
  {
    id: "MOV-1004",
    memberName: "Sara Alemu",
    plan: "Gym",
    workouts: ["Gym"],
    trainers: [],
    duration: 1,
    workoutAmount: 2500,
    trainerAmount: 0,
    amount: 2500,
    date: "2026-09-30",
    method: "Telebirr",
    status: "Pending"
  }
];

const plans = [
  {
    id: "yoga",
    name: "Yoga",
    description: "Flexibility & Wellness",
    price: 1500,
    icon: Flower2
  },
  {
    id: "gym",
    name: "Gym",
    description: "Strength & Fitness",
    price: 2500,
    icon: Dumbbell
  },
  {
    id: "fitness",
    name: "Fitness Plus",
    description: "Complete Fitness Package",
    price: 3500,
    icon: Crown
  }
];

const durations = [
  { label: "1 Month", months: 1 },
  { label: "3 Months", months: 3 },
  { label: "6 Months", months: 6 },
  { label: "12 Months", months: 12 }
];

const paymentMethods = [
  { id: "telebirr", name: "Telebirr", logo: "/telebirr-logo.png" },
  { id: "cbe", name: "CBE Birr", logo: "/cbe-birr-logo.png" },
  { id: "bank", name: "Bank Transfer", icon: Building2 },
  { id: "cash", name: "Cash Payment", icon: Banknote }
];

function readStorage(key, fallback) {
  try {
    const saved = localStorage.getItem(key);

    if (saved === null) return fallback;

    const parsed = JSON.parse(saved);

    return Array.isArray(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
}

function formatMoney(amount) {
  return `Br. ${Number(amount || 0).toLocaleString("en-US")}`;
}

function formatDate(date) {
  if (!date) return "—";

  const parsedDate = new Date(`${date}T00:00:00`);

  if (Number.isNaN(parsedDate.getTime())) return "—";

  return parsedDate.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric"
  });
}

function getMemberName(member) {
  if (!member) return "Unnamed Member";

  if (typeof member === "string") return member;

  return (
    member.name ||
    member.fullName ||
    member.memberName ||
    [member.firstName, member.lastName].filter(Boolean).join(" ") ||
    member.email ||
    "Unnamed Member"
  );
}

function getTrainerName(trainer) {
  if (!trainer) return "Unnamed Trainer";

  return (
    trainer.name ||
    trainer.fullName ||
    trainer.trainerName ||
    [trainer.firstName, trainer.lastName].filter(Boolean).join(" ") ||
    "Unnamed Trainer"
  );
}

function getTrainerId(trainer, index) {
  return String(trainer.id ?? trainer._id ?? index);
}

function getTodayISO() {
  const date = new Date();

  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0")
  ].join("-");
}

function getLatestMembership(memberId, memberName) {
  const subscriptions = readStorage(
    SUBSCRIPTIONS_STORAGE_KEY,
    []
  );

  const membershipPlans = readStorage(
    MEMBERSHIP_PLANS_KEY,
    []
  );

  const hasMemberId =
    memberId !== undefined && memberId !== null;

  let memberSubscriptions = subscriptions.filter(subscription =>
    hasMemberId &&
    String(subscription.memberId) === String(memberId)
  );

  if (memberSubscriptions.length === 0 && memberName) {
    memberSubscriptions = subscriptions.filter(
      subscription =>
        String(subscription.memberName || "").trim().toLowerCase() ===
        String(memberName).trim().toLowerCase()
    );
  }

  memberSubscriptions.sort((a, b) => {
    const dateDifference = String(b.startDate || "").localeCompare(
      String(a.startDate || "")
    );

    if (dateDifference !== 0) return dateDifference;

    return String(b.createdAt || b.id || "").localeCompare(
      String(a.createdAt || a.id || "")
    );
  });

  const subscription = memberSubscriptions[0];

  if (!subscription) return null;

  const matchingPlan = membershipPlans.find(
    plan => String(plan.id) === String(subscription.planId)
  );

  const standardPlan = membershipPlans.find(
    plan => String(plan.name || "").toLowerCase() === "standard"
  );

  let benefits = Array.isArray(subscription.benefits)
    ? [...subscription.benefits]
    : Array.isArray(matchingPlan?.benefits)
      ? [...matchingPlan.benefits]
      : [];

  if (
    benefits.some(benefit =>
      String(benefit).toLowerCase().includes("all standard benefits")
    ) &&
    Array.isArray(standardPlan?.benefits)
  ) {
    benefits = [
      ...benefits.filter(
        benefit =>
          !String(benefit).toLowerCase().includes("all standard benefits")
      ),
      ...standardPlan.benefits
    ];
  }

  const today = getTodayISO();

  const isActive =
    String(subscription.status).toLowerCase() === "active" &&
    String(subscription.paymentStatus || "").toLowerCase() !== "pending" &&
    Boolean(subscription.startDate) &&
    subscription.startDate <= today &&
    Boolean(subscription.expiryDate) &&
    subscription.expiryDate >= today;

  return {
    ...subscription,
    benefits,
    isActive,
    planName:
      subscription.planName ||
      subscription.plan ||
      matchingPlan?.name ||
      "Membership",
    planPrice: Number(
      subscription.price ??
      subscription.amount ??
      subscription.membershipAmount ??
      subscription.planPrice ??
      matchingPlan?.price ??
      0
    )
  };
}

function Payment({ members = [], trainers = [] }) {
  const availableTrainers = trainers.filter(
    trainer => trainer.status?.toLowerCase() === "active"
  );

  const [payments, setPayments] = useState(() =>
    readStorage(PAYMENT_STORAGE_KEY, initialPayments)
  );

  useEffect(() => {
    try {
      localStorage.setItem(
        PAYMENT_STORAGE_KEY,
        JSON.stringify(payments)
      );

      window.dispatchEvent(
        new CustomEvent("moviqPaymentsUpdated", {
          detail: payments
        })
      );
    } catch (error) {
      console.error("Error saving payments:", error);
    }
  }, [payments]);

  useEffect(() => {
    const handleExternalPaymentUpdate = event => {
      if (Array.isArray(event.detail)) {
        setPayments(event.detail);
      }
    };

    window.addEventListener(
      "moviqPaymentsUpdated",
      handleExternalPaymentUpdate
    );

    return () => {
      window.removeEventListener(
        "moviqPaymentsUpdated",
        handleExternalPaymentUpdate
      );
    };
  }, []);

  useEffect(() => {
    const handleSubscriptionUpdate = () => {
      setPayments(previous => [...previous]);
    };

    window.addEventListener(
      "moviqSubscriptionsUpdated",
      handleSubscriptionUpdate
    );

    return () => {
      window.removeEventListener(
        "moviqSubscriptionsUpdated",
        handleSubscriptionUpdate
      );
    };
  }, []);

  const [selectedMember, setSelectedMember] = useState("");
  const [selectedPlans, setSelectedPlans] = useState(["gym"]);
  const [trainerChoices, setTrainerChoices] = useState({});
  const [selectedDuration, setSelectedDuration] = useState(1);
  const [selectedMethod, setSelectedMethod] = useState("telebirr");
  const [message, setMessage] = useState("");

  const selectedMemberDetails = members.find(
    (member, index) =>
      String(member.id ?? member._id ?? index) === selectedMember
  );

  const selectedMemberName = selectedMemberDetails
    ? getMemberName(selectedMemberDetails)
    : "";

  const latestMembership = selectedMemberDetails
    ? getLatestMembership(selectedMember, selectedMemberName)
    : null;

  const hasActiveMembership = Boolean(latestMembership?.isActive);

  const membershipPayment = latestMembership
    ? payments.find(payment =>
        payment.paymentType === "Membership" &&
        latestMembership.id &&
        String(payment.subscriptionId) === String(latestMembership.id)
      ) ||
      payments.find(payment =>
        payment.paymentType === "Membership" &&
        String(payment.memberId ?? "").toLowerCase() ===
          String(selectedMember).toLowerCase() &&
        String(payment.plan || "").toLowerCase() ===
          String(latestMembership.planName).toLowerCase()
      ) ||
      payments.find(payment =>
        payment.paymentType === "Membership" &&
        String(payment.memberName || "").trim().toLowerCase() ===
          selectedMemberName.trim().toLowerCase() &&
        String(payment.plan || "").toLowerCase() ===
          String(latestMembership.planName).toLowerCase()
      )
    : null;

  const membershipFee = latestMembership
    ? Number(
        membershipPayment?.amount ||
        latestMembership.planPrice ||
        0
      )
    : 0;

  const membershipPaymentStatus =
    membershipPayment?.status ||
    latestMembership?.paymentStatus ||
    latestMembership?.status ||
    "Not recorded";

  const hasIncludedPersonalTraining = Boolean(
    latestMembership?.benefits?.some(benefit =>
      String(benefit).toLowerCase().includes("personal training")
    )
  );

  const selectedDurationLabel =
    durations.find(item => item.months === selectedDuration)?.label ||
    "1 Month";

  const chosenPlans = plans.filter(item =>
    selectedPlans.includes(item.id)
  );

  const monthlyWorkoutTotal = chosenPlans.reduce(
    (total, item) => total + item.price,
    0
  );

  const monthlyTrainerTotal = hasIncludedPersonalTraining
    ? 0
    : chosenPlans.reduce(
        (total, item) =>
          total +
          (trainerChoices[item.id]?.withTrainer ? TRAINER_FEE : 0),
        0
      );

  const monthlyTotal = monthlyWorkoutTotal + monthlyTrainerTotal;
  const totalAmount = monthlyTotal * selectedDuration;

  const trainerCount = chosenPlans.filter(
    item => trainerChoices[item.id]?.withTrainer
  ).length;

  const successfulPayments = payments.filter(
    payment => payment.status?.toLowerCase() === "paid"
  ).length;

  const pendingPayments = payments.filter(
    payment => payment.status?.toLowerCase() === "pending"
  ).length;

  const totalPayments = payments
    .filter(payment => payment.status?.toLowerCase() === "paid")
    .reduce(
      (total, payment) => total + Number(payment.amount || 0),
      0
    );

  const today = new Date();
  const currentMonth = today.getMonth();
  const currentYear = today.getFullYear();

  const thisMonth = payments
    .filter(payment => {
      if (payment.status?.toLowerCase() !== "paid") return false;

      const paymentDate = new Date(`${payment.date}T00:00:00`);

      if (Number.isNaN(paymentDate.getTime())) return false;

      return (
        paymentDate.getMonth() === currentMonth &&
        paymentDate.getFullYear() === currentYear
      );
    })
    .reduce(
      (total, payment) => total + Number(payment.amount || 0),
      0
    );

  const togglePlan = planId => {
    setSelectedPlans(previous =>
      previous.includes(planId)
        ? previous.filter(id => id !== planId)
        : [...previous, planId]
    );

    setMessage("");
  };

  const updateTrainerChoice = (planId, updates) => {
    setTrainerChoices(previous => ({
      ...previous,
      [planId]: {
        withTrainer: previous[planId]?.withTrainer || false,
        trainerId: previous[planId]?.trainerId || "",
        ...updates
      }
    }));

    setMessage("");
  };

  const handlePayment = () => {
    if (!selectedMemberDetails) {
      setMessage("Please select a registered member first.");
      return;
    }

    const currentMembership = getLatestMembership(
      selectedMember,
      selectedMemberName
    );

    if (!currentMembership?.isActive) {
      setMessage(
        "This member needs an Active membership before purchasing workouts. Please complete the membership payment first."
      );
      return;
    }

    if (selectedPlans.length === 0) {
      setMessage("Please select at least one workout.");
      return;
    }

    const includesPersonalTraining = Boolean(
      currentMembership.benefits?.some(benefit =>
        String(benefit).toLowerCase().includes("personal training")
      )
    );

    const missingTrainer = chosenPlans.find(
      item =>
        trainerChoices[item.id]?.withTrainer &&
        !trainerChoices[item.id]?.trainerId
    );

    if (missingTrainer) {
      setMessage(`Please select a trainer for ${missingTrainer.name}.`);
      return;
    }

    const methodName = paymentMethods.find(
      item => item.id === selectedMethod
    )?.name;

    const workoutNames = chosenPlans.map(item => item.name).join(", ");

    const trainerDetails = chosenPlans
      .filter(item => trainerChoices[item.id]?.withTrainer)
      .map(item => {
        const selectedTrainer = availableTrainers.find(
          (trainer, index) =>
            getTrainerId(trainer, index) ===
            String(trainerChoices[item.id].trainerId)
        );

        return {
          workout: item.name,
          trainer: selectedTrainer
            ? getTrainerName(selectedTrainer)
            : ""
        };
      });

    const actualMonthlyTrainerTotal = includesPersonalTraining
      ? 0
      : chosenPlans.reduce(
          (total, item) =>
            total +
            (trainerChoices[item.id]?.withTrainer ? TRAINER_FEE : 0),
          0
        );

    const actualMonthlyTotal =
      monthlyWorkoutTotal + actualMonthlyTrainerTotal;

    const actualTotalAmount =
      actualMonthlyTotal * selectedDuration;

    const confirmed = window.confirm(
      `Confirm workout payment for ${selectedMemberName}?\n\n` +
      `Membership: ${currentMembership.planName}\n` +
      `Membership fee: ${formatMoney(currentMembership.planPrice)} (separate)\n` +
      `Workouts: ${workoutNames}\n` +
      `Duration: ${selectedDurationLabel}\n` +
      `Workout fees: ${formatMoney(monthlyWorkoutTotal * selectedDuration)}\n` +
      `Trainer fees: ${formatMoney(actualMonthlyTrainerTotal * selectedDuration)}\n` +
      `Workout payment total: ${formatMoney(actualTotalAmount)}\n` +
      `Method: ${methodName}\n\n` +
      `The membership fee is not included in this workout payment.\n\n` +
      `Confirm that the workout payment has been received.`
    );

    if (!confirmed) return;

    const newPayment = {
      id: `MOV-${Date.now()}`,
      memberId: selectedMember,
      memberName: selectedMemberName,
      plan: workoutNames,
      workouts: chosenPlans.map(item => item.name),
      trainers: trainerDetails,
      duration: selectedDuration,
      workoutAmount: monthlyWorkoutTotal * selectedDuration,
      trainerAmount: actualMonthlyTrainerTotal * selectedDuration,
      amount: actualTotalAmount,
      date: getTodayISO(),
      method: methodName,
      status: "Paid",
      paidAt: new Date().toISOString()
    };

    setPayments(previous => [newPayment, ...previous]);

    // RECORD THE SUCCESSFUL WORKOUT PAYMENT IN RECENT ACTIVITY.
    logActivity({
      type: "payment",
      action: `Payment received: ${selectedMemberName} — ${formatMoney(actualTotalAmount)}`
    });

    setMessage(
      `Workout payment recorded successfully for ${selectedMemberName}!`
    );
  };

  // CONFIRM MEMBERSHIP PAYMENT AND ACTIVATE THE MATCHING SUBSCRIPTION.
  const handleConfirmMembershipPayment = payment => {
    if (payment.paymentType !== "Membership") return;

    if (payment.status?.toLowerCase() === "paid") return;

    const confirmed = window.confirm(
      `Confirm membership payment?\n\n` +
      `Member: ${payment.memberName}\n` +
      `Membership: ${payment.plan}\n` +
      `Amount: ${formatMoney(payment.amount)}\n\n` +
      `Only continue if you have received the payment.`
    );

    if (!confirmed) return;

    const enteredMethod = window.prompt(
      "Enter the payment method:\nTelebirr, CBE Birr, Bank Transfer, or Cash Payment",
      "Telebirr"
    );

    if (enteredMethod === null) return;

    const allowedMethods = [
      "Telebirr",
      "CBE Birr",
      "Bank Transfer",
      "Cash Payment"
    ];

    const matchedMethod = allowedMethods.find(
      method => method.toLowerCase() === enteredMethod.trim().toLowerCase()
    );

    if (!matchedMethod) {
      window.alert(
        "Please enter Telebirr, CBE Birr, Bank Transfer, or Cash Payment."
      );
      return;
    }

    try {
      const subscriptions = readStorage(
        SUBSCRIPTIONS_STORAGE_KEY,
        []
      );

      let matchingSubscription = subscriptions.find(
        subscription =>
          payment.subscriptionId &&
          String(subscription.id) === String(payment.subscriptionId)
      );

      // FALLBACK 1: MATCH MEMBER ID AND MEMBERSHIP PLAN.
      if (!matchingSubscription) {
        matchingSubscription = subscriptions
          .filter(subscription => {
            const sameMember =
              payment.memberId != null &&
              subscription.memberId != null &&
              String(subscription.memberId) === String(payment.memberId);

            const samePlan =
              String(
                subscription.planName || subscription.plan || ""
              ).trim().toLowerCase() ===
              String(payment.plan || "").trim().toLowerCase();

            return sameMember && samePlan;
          })
          .sort((a, b) =>
            String(b.startDate || "").localeCompare(
              String(a.startDate || "")
            )
          )[0];
      }

      // FALLBACK 2: MATCH MEMBER NAME AND MEMBERSHIP PLAN.
      if (!matchingSubscription) {
        matchingSubscription = subscriptions
          .filter(subscription => {
            const sameMember =
              String(subscription.memberName || "").trim().toLowerCase() ===
              String(payment.memberName || "").trim().toLowerCase();

            const samePlan =
              String(
                subscription.planName || subscription.plan || ""
              ).trim().toLowerCase() ===
              String(payment.plan || "").trim().toLowerCase();

            return sameMember && samePlan;
          })
          .sort((a, b) =>
            String(b.startDate || "").localeCompare(
              String(a.startDate || "")
            )
          )[0];
      }

      if (!matchingSubscription) {
        window.alert(
          "The membership subscription could not be found. No payment was changed. Please check the Membership page."
        );
        return;
      }

      const updatedSubscriptions = subscriptions.map(subscription =>
        String(subscription.id) === String(matchingSubscription.id)
          ? {
              ...subscription,
              paymentStatus: "Paid",
              status: "Active"
            }
          : subscription
      );

      const updatedPayment = {
        ...payment,
        subscriptionId: matchingSubscription.id,
        memberId: payment.memberId ?? matchingSubscription.memberId,
        status: "Paid",
        method: matchedMethod,
        date: getTodayISO(),
        paidAt: new Date().toISOString()
      };

      const updatedPayments = payments.map(item =>
        item.id === payment.id ? updatedPayment : item
      );

      // SAVE BOTH RECORDS BEFORE UPDATING THE SCREEN.
      localStorage.setItem(
        SUBSCRIPTIONS_STORAGE_KEY,
        JSON.stringify(updatedSubscriptions)
      );

      localStorage.setItem(
        PAYMENT_STORAGE_KEY,
        JSON.stringify(updatedPayments)
      );

      setPayments(updatedPayments);

      window.dispatchEvent(
        new CustomEvent("moviqSubscriptionsUpdated", {
          detail: updatedSubscriptions
        })
      );

      window.dispatchEvent(
        new CustomEvent("moviqPaymentsUpdated", {
          detail: updatedPayments
        })
      );

      // RECORD THE SUCCESSFUL MEMBERSHIP PAYMENT IN RECENT ACTIVITY.
      logActivity({
        type: "payment",
        action: `Membership payment received: ${payment.memberName} — ${formatMoney(payment.amount)}`
      });

      window.alert(
        `Membership payment confirmed for ${payment.memberName}!\n\n` +
        `Payment: Paid\n` +
        `Membership: Active\n` +
        `Amount: ${formatMoney(payment.amount)}`
      );
    } catch (error) {
      console.error("Error confirming membership payment:", error);

      window.alert(
        "There was a problem confirming the membership payment. Please try again."
      );
    }
  };

  const handleReceipt = payment => {
    const isMembership = payment.paymentType === "Membership";

    const trainerInfo = payment.trainers?.length
      ? payment.trainers
          .map(item => `${item.workout}: ${item.trainer}`)
          .join("\n")
      : "No trainer";

    window.alert(
      `MOVIQ PAYMENT RECEIPT\n\n` +
      `Receipt: ${payment.id}\n` +
      `Member: ${payment.memberName || "Not recorded"}\n` +
      `${isMembership ? "Membership" : "Workouts"}: ${
        isMembership
          ? payment.plan || "Membership"
          : payment.workouts?.join(", ") || payment.plan || "Not recorded"
      }\n` +
      `${isMembership ? "" : `Trainers:\n${trainerInfo}\n\n`}` +
      `Duration: ${payment.duration || 1} month(s)\n` +
      `Workout Fee: ${formatMoney(
        isMembership ? payment.amount : payment.workoutAmount ?? payment.amount
      )}\n` +
      `Trainer Fee: ${formatMoney(
        isMembership ? 0 : payment.trainerAmount ?? 0
      )}\n` +
      `Total: ${formatMoney(payment.amount)}\n` +
      `Payment Method: ${payment.method || "Awaiting Payment"}\n` +
      `Date: ${formatDate(payment.date)}\n` +
      `Status: ${payment.status}`
    );
  };

  return (
    <div className="payment-page">
      <div className="payment-header">
        <div className="payment-title">
          <CreditCard size={34} />
          <div>
            <h1>
              Payment <span>Management</span>
            </h1>
            <p>
              Manage member payments and membership subscriptions.
            </p>
          </div>
        </div>
      </div>

      {/* PAYMENT STATISTICS */}
      <div className="payment-stats">
        <div className="payment-stat-card">
          <div className="payment-stat-icon">
            <CreditCard />
          </div>
          <div>
            <p>Total Payments</p>
            <h2>{formatMoney(totalPayments)}</h2>
            <span className="payment-growth">Recorded revenue</span>
          </div>
        </div>

        <div className="payment-stat-card">
          <div className="payment-stat-icon">
            <CalendarDays />
          </div>
          <div>
            <p>This Month</p>
            <h2>{formatMoney(thisMonth)}</h2>
            <span className="payment-growth">Monthly revenue</span>
          </div>
        </div>

        <div className="payment-stat-card">
          <div className="payment-stat-icon">
            <CircleCheck />
          </div>
          <div>
            <p>Successful Payments</p>
            <h2>{successfulPayments}</h2>
            <span className="payment-growth">Confirmed records</span>
          </div>
        </div>

        <div className="payment-stat-card">
          <div className="payment-stat-icon pending-icon">
            <Clock3 />
          </div>
          <div>
            <p>Pending Payments</p>
            <h2>{pendingPayments}</h2>
            <span className="payment-warning">
              Awaiting confirmation
            </span>
          </div>
        </div>
      </div>

      <div className="payment-main-grid">
        <div className="payment-left">
          <section className="payment-panel plan-panel">
            <div className="payment-section-heading">
              <UserRound />
              <h2>Select Member</h2>
            </div>

            <div className="member-select-wrapper">
              <select
                className="payment-member-select"
                value={selectedMember}
                onChange={event => {
                  setSelectedMember(event.target.value);
                  setMessage("");
                }}
              >
                <option value="">Choose a registered member</option>

                {members.map((member, index) => {
                  const memberId = String(
                    member.id ?? member._id ?? index
                  );

                  return (
                    <option key={memberId} value={memberId}>
                      {getMemberName(member)}
                    </option>
                  );
                })}
              </select>

              {members.length === 0 && (
                <p className="payment-demo-message">
                  No registered members were provided. Connect the
                  Members page to select customers here.
                </p>
              )}

              {selectedMemberDetails && (
                <p className="payment-demo-message">
                  {hasActiveMembership
                    ? `Active membership: ${latestMembership.planName}`
                    : latestMembership
                      ? `${latestMembership.planName} membership is ${membershipPaymentStatus}. Complete the membership payment before purchasing workouts.`
                      : "This member has no membership subscription. Assign a membership before purchasing workouts."}
                </p>
              )}
            </div>

            <div className="payment-section-heading workout-heading">
              <Dumbbell />
              <h2>Select Workout Plans</h2>
              <span className="selection-hint">Choose multiple</span>
            </div>

            <div className="payment-plan-grid">
              {plans.map(item => {
                const Icon = item.icon;
                const isSelected = selectedPlans.includes(item.id);

                return (
                  <button
                    key={item.id}
                    type="button"
                    className={`payment-plan-card ${isSelected ? "selected" : ""}`}
                    onClick={() => togglePlan(item.id)}
                  >
                    {isSelected && (
                      <span className="plan-check">
                        <Check size={14} />
                      </span>
                    )}

                    <Icon className="plan-icon" size={43} />
                    <h3>{item.name}</h3>
                    <p>{item.description}</p>

                    <div className="plan-price">
                      {formatMoney(item.price)}
                      <small> / month</small>
                    </div>
                  </button>
                );
              })}
            </div>

            {chosenPlans.length > 0 && (
              <div className="trainer-selection-area">
                <div className="trainer-section-title">
                  <Users size={19} />
                  <div>
                    <h3>Personal Trainer</h3>
                    <p>
                      Would you like a trainer for each selected workout?
                    </p>

                    {hasIncludedPersonalTraining && (
                      <p>
                        Personal Training is included in this membership.
                        Selecting a trainer will not add an extra fee.
                      </p>
                    )}
                  </div>
                </div>

                {chosenPlans.map(item => {
                  const choice = trainerChoices[item.id] || {};
                  const wantsTrainer = Boolean(choice.withTrainer);

                  return (
                    <div className="trainer-workout-row" key={item.id}>
                      <div className="trainer-workout-top">
                        <strong>{item.name}</strong>
                        <span>
                          {hasIncludedPersonalTraining
                            ? "Included with membership"
                            : `Trainer: ${formatMoney(TRAINER_FEE)} / month`}
                        </span>
                      </div>

                      <div className="trainer-choice-buttons">
                        <button
                          type="button"
                          className={
                            !wantsTrainer
                              ? "trainer-choice active"
                              : "trainer-choice"
                          }
                          onClick={() =>
                            updateTrainerChoice(item.id, {
                              withTrainer: false,
                              trainerId: ""
                            })
                          }
                        >
                          No, without trainer
                        </button>

                        <button
                          type="button"
                          className={
                            wantsTrainer
                              ? "trainer-choice active"
                              : "trainer-choice"
                          }
                          onClick={() =>
                            updateTrainerChoice(item.id, {
                              withTrainer: true
                            })
                          }
                        >
                          Yes, with trainer
                        </button>
                      </div>

                      {wantsTrainer && (
                        <div className="trainer-dropdown">
                          <UserCheck size={18} />

                          <select
                            value={choice.trainerId || ""}
                            onChange={event =>
                              updateTrainerChoice(item.id, {
                                trainerId: event.target.value
                              })
                            }
                          >
                            <option value="">Choose a trainer</option>

                            {availableTrainers.map((trainer, index) => (
                              <option
                                key={getTrainerId(trainer, index)}
                                value={getTrainerId(trainer, index)}
                              >
                                {getTrainerName(trainer)}
                              </option>
                            ))}
                          </select>

                          {availableTrainers.length === 0 && (
                            <span>No active trainers available.</span>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            <div className="payment-duration">
              <h3>Select Duration</h3>

              <div className="duration-options">
                {durations.map(duration => (
                  <button
                    key={duration.months}
                    type="button"
                    className={
                      selectedDuration === duration.months
                        ? "duration-btn active"
                        : "duration-btn"
                    }
                    onClick={() => {
                      setSelectedDuration(duration.months);
                      setMessage("");
                    }}
                  >
                    {selectedDuration === duration.months && (
                      <Check size={14} />
                    )}
                    {duration.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="payment-methods">
              <h3>Payment Method</h3>

              <div className="payment-method-grid">
                {paymentMethods.map(method => {
                  const Icon = method.icon;

                  return (
                    <button
                      key={method.id}
                      type="button"
                      className={
                        selectedMethod === method.id
                          ? "payment-method selected"
                          : "payment-method"
                      }
                      onClick={() => {
                        setSelectedMethod(method.id);
                        setMessage("");
                      }}
                    >
                      {method.logo ? (
                        <img
                          className={`payment-method-logo ${method.id}`}
                          src={method.logo}
                          alt={`${method.name} logo`}
                        />
                      ) : (
                        <Icon size={21} />
                      )}

                      <span>{method.name}</span>

                      {selectedMethod === method.id && (
                        <Check size={16} className="method-check" />
                      )}
                    </button>
                  );
                })}
              </div>

              <p className="payment-demo-message">
                Confirm the payment outside MOVIQ before recording it.
                This page does not process real bank transfers.
              </p>
            </div>
          </section>
        </div>

        {/* PAYMENT SUMMARY */}
        <div className="payment-right">
          <section className="payment-panel summary-panel">
            <div className="payment-section-heading">
              <Receipt />
              <h2>Payment Summary</h2>
            </div>

            <div className="summary-row">
              <span>Member Name:</span>
              <strong>{selectedMemberName || "Not selected"}</strong>
            </div>

            {latestMembership && (
              <>
                <div className="summary-row">
                  <span>Membership Plan:</span>
                  <strong>{latestMembership.planName}</strong>
                </div>

                <div className="summary-row">
                  <span>Membership Fee:</span>
                  <strong>{formatMoney(membershipFee)}</strong>
                </div>

                <div className="summary-row">
                  <span>Membership Payment:</span>
                  <strong>{membershipPaymentStatus}</strong>
                </div>

                <div className="summary-row">
                  <span>Membership Expiry:</span>
                  <strong>{formatDate(latestMembership.expiryDate)}</strong>
                </div>

                <p className="payment-demo-message">
                  Membership fee is recorded separately and is not added to
                  the workout payment below.
                </p>
              </>
            )}

            <div className="summary-row">
              <span>Selected Workouts:</span>
              <strong>
                {chosenPlans.length
                  ? chosenPlans.map(item => item.name).join(", ")
                  : "None"}
              </strong>
            </div>

            {chosenPlans.map(item => (
              <div className="summary-row summary-detail" key={item.id}>
                <span>{item.name}:</span>
                <strong>{formatMoney(item.price)} / month</strong>
              </div>
            ))}

            {chosenPlans.map(item => {
              const choice = trainerChoices[item.id];

              const trainer = availableTrainers.find(
                (person, index) =>
                  getTrainerId(person, index) ===
                  String(choice?.trainerId)
              );

              return choice?.withTrainer ? (
                <div
                  className="summary-row summary-detail"
                  key={`trainer-${item.id}`}
                >
                  <span>{item.name} Trainer:</span>
                  <strong>
                    {trainer
                      ? getTrainerName(trainer)
                      : "Choose trainer"}
                  </strong>
                </div>
              ) : null;
            })}

            <div className="summary-row">
              <span>Workout Fees:</span>
              <strong>{formatMoney(monthlyWorkoutTotal)}</strong>
            </div>

            <div className="summary-row">
              <span>Trainer Fees ({trainerCount}):</span>
              <strong>{formatMoney(monthlyTrainerTotal)}</strong>
            </div>

            <div className="summary-row">
              <span>Monthly Workout Total:</span>
              <strong>{formatMoney(monthlyTotal)}</strong>
            </div>

            <div className="summary-row">
              <span>Duration:</span>
              <strong>{selectedDurationLabel}</strong>
            </div>

            <div className="summary-row">
              <span>Payment Method:</span>
              <strong>
                {paymentMethods.find(item => item.id === selectedMethod)?.name}
              </strong>
            </div>

            <div className="summary-row total-row">
              <span>Workout Payment Total:</span>
              <strong>{formatMoney(totalAmount)}</strong>
            </div>

            <button
              type="button"
              className="pay-now-button"
              onClick={handlePayment}
              disabled={
                !selectedMemberDetails ||
                selectedPlans.length === 0 ||
                !hasActiveMembership
              }
            >
              <CreditCard size={20} />
              Record Workout Payment
              <ArrowRight size={17} />
            </button>

            {message && (
              <p className="payment-demo-message" role="status">
                {message}
              </p>
            )}
          </section>

          <section className="payment-reminder">
            <div className="reminder-icon">
              <Bell size={27} />
            </div>

            <div>
              <h3>Payment Reminder</h3>
              <p>
                Remember to check membership expiry dates and upcoming payments.
              </p>
              <span>Keep member payment records up to date.</span>
            </div>
          </section>
        </div>

        {/* PAYMENT HISTORY */}
        <section className="payment-panel history-panel">
          <div className="payment-section-heading history-heading">
            <History />
            <h2>Payment History</h2>

            <button
              type="button"
              onClick={() =>
                document
                  .getElementById("payment-history-table")
                  ?.scrollIntoView({ behavior: "smooth" })
              }
            >
              View All <ArrowRight size={15} />
            </button>
          </div>

          <div className="payment-table-wrapper">
            <table className="payment-table" id="payment-history-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Member</th>
                  <th>Workout / Membership</th>
                  <th>Trainer</th>
                  <th>Duration</th>
                  <th>Workout Fee</th>
                  <th>Trainer Fee</th>
                  <th>Total</th>
                  <th>Date</th>
                  <th>Method</th>
                  <th>Status</th>
                  <th>Action</th>
                  <th>Receipt</th>
                </tr>
              </thead>

              <tbody>
                {payments.map((payment, index) => {
                  const isMembership =
                    payment.paymentType === "Membership";

                  const trainerNames = payment.trainers?.length
                    ? payment.trainers
                        .map(item => `${item.workout}: ${item.trainer}`)
                        .join(", ")
                    : "No trainer";

                  return (
                    <tr key={payment.id || index}>
                      <td>{index + 1}</td>

                      <td className="history-member-name">
                        {payment.memberName || "Not recorded"}
                      </td>

                      <td>
                        {isMembership
                          ? `Membership: ${payment.plan || "Plan"}`
                          : payment.workouts?.join(", ") ||
                            payment.plan ||
                            "Not recorded"}
                      </td>

                      <td className="history-trainer-name">
                        {isMembership ? "—" : trainerNames}
                      </td>

                      <td>{payment.duration || 1} Month(s)</td>

                      <td>
                        {formatMoney(
                          isMembership
                            ? payment.amount
                            : payment.workoutAmount ?? payment.amount
                        )}
                      </td>

                      <td>
                        {formatMoney(
                          isMembership ? 0 : payment.trainerAmount ?? 0
                        )}
                      </td>

                      <td className="history-total">
                        {formatMoney(payment.amount)}
                      </td>

                      <td>{formatDate(payment.date)}</td>
                      <td>{payment.method || "—"}</td>

                      <td>
                        <span
                          className={`payment-status ${(payment.status || "Pending").toLowerCase()}`}
                        >
                          {payment.status?.toLowerCase() === "paid" ? (
                            <CircleCheck size={14} />
                          ) : (
                            <Clock3 size={14} />
                          )}
                          {payment.status || "Pending"}
                        </span>
                      </td>

                      <td>
                        {isMembership &&
                        payment.status?.toLowerCase() !== "paid" ? (
                          <button
                            type="button"
                            className="receipt-button"
                            title="Confirm membership payment"
                            onClick={() =>
                              handleConfirmMembershipPayment(payment)
                            }
                          >
                            <Check size={17} />
                          </button>
                        ) : (
                          "—"
                        )}
                      </td>

                      <td>
                        <button
                          type="button"
                          className="receipt-button"
                          title="View receipt"
                          onClick={() => handleReceipt(payment)}
                        >
                          <Download size={17} />
                        </button>
                      </td>
                    </tr>
                  );
                })}

                {payments.length === 0 && (
                  <tr>
                    <td colSpan="13" className="empty-payment-history">
                      No payment records yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
}

export default Payment;
