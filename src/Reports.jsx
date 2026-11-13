
import React, { useMemo, useState } from "react";
import {
  BarChart3,
  CreditCard,
  Users,
  Wallet,
  TrendingUp,
  Crown,
  Dumbbell,
  PieChart,
} from "lucide-react";
import "./Reports.css";

const GREEN = "#A9EF26";

const money = (value) =>
  `Br. ${Number(value || 0).toLocaleString("en-US")}`;

const getDate = (value) => {
  if (!value) return null;

  const date = new Date(value);

  return Number.isNaN(date.getTime()) ? null : date;
};

const isPaid = (payment) =>
  String(payment.status || "").toLowerCase() === "paid";

const isMembershipPayment = (payment) =>
  String(payment.paymentType || payment.type || "")
    .toLowerCase()
    .includes("membership");

export default function Reports({ members = [], payments = [] }) {
  const [period, setPeriod] = useState("This Month");

  // FILTER PAYMENTS BY SELECTED PERIOD
  const filteredPayments = useMemo(() => {
    const now = new Date();

    return payments.filter((payment) => {
      const date = getDate(payment.date || payment.createdAt);

      if (!date) return false;

      if (period === "All Time") return true;

      if (period === "This Month") {
        return (
          date.getMonth() === now.getMonth() &&
          date.getFullYear() === now.getFullYear()
        );
      }

      return date.getFullYear() === now.getFullYear();
    });
  }, [payments, period]);

  // PAID PAYMENT RECORDS
  const paidPayments = filteredPayments.filter(isPaid);

  const membershipPayments = paidPayments.filter(
    isMembershipPayment
  );

  const workoutPayments = paidPayments.filter(
    (payment) => !isMembershipPayment(payment)
  );

  // AUTOMATIC REVENUE CALCULATIONS
  const totalRevenue = paidPayments.reduce(
    (sum, payment) => sum + Number(payment.amount || 0),
    0
  );

  const membershipRevenue = membershipPayments.reduce(
    (sum, payment) => sum + Number(payment.amount || 0),
    0
  );

  const workoutRevenue = workoutPayments.reduce(
    (sum, payment) => sum + Number(payment.amount || 0),
    0
  );

  // PENDING PAYMENT COUNT
  const pendingPayments = filteredPayments.filter(
    (payment) =>
      String(payment.status || "").toLowerCase() === "pending"
  );

  // MEMBER STATUS: SAME SOURCE AS THE DASHBOARD
  const memberStatuses = useMemo(() => {
    return members.reduce(
      (result, member) => {
        const status = String(member.status || "").toLowerCase();

        if (status === "active") {
          result.active += 1;
        } else if (status === "pending") {
          result.pending += 1;
        } else {
          result.expired += 1;
        }

        return result;
      },
      {
        active: 0,
        pending: 0,
        expired: 0,
      }
    );
  }, [members]);

  // MEMBERSHIP PLAN COUNTS
  const planCounts = useMemo(() => {
    return members.reduce((result, member) => {
      const plan = member.plan || "Other";

      result[plan] = (result[plan] || 0) + 1;

      return result;
    }, {});
  }, [members]);

  // AUTOMATIC MONTHLY REVENUE CHART
  const monthlyRevenue = useMemo(() => {
    return Array.from({ length: 6 }, (_, index) => {
      const date = new Date();

      date.setDate(1);
      date.setMonth(date.getMonth() - (5 - index));

      const amount = payments
        .filter((payment) => {
          const paymentDate = getDate(
            payment.date || payment.createdAt
          );

          return (
            isPaid(payment) &&
            paymentDate &&
            paymentDate.getMonth() === date.getMonth() &&
            paymentDate.getFullYear() === date.getFullYear()
          );
        })
        .reduce(
          (sum, payment) => sum + Number(payment.amount || 0),
          0
        );

      return {
        month: date.toLocaleString("en-US", {
          month: "short",
        }),
        amount,
      };
    });
  }, [payments]);

  const maxRevenue = Math.max(
    ...monthlyRevenue.map((item) => item.amount),
    1
  );

  // MOST RECENT PAYMENT RECORDS
  const recentPayments = [...filteredPayments]
    .sort((a, b) => {
      const dateA =
        getDate(a.date || a.createdAt)?.getTime() || 0;

      const dateB =
        getDate(b.date || b.createdAt)?.getTime() || 0;

      return dateB - dateA;
    })
    .slice(0, 6);

  const getMemberName = (payment) => {
    const member = members.find(
      (item) =>
        String(item.id) === String(payment.memberId) ||
        item.name === payment.memberName
    );

    return member?.name || payment.memberName || "Unknown Member";
  };

  // MEMBERSHIP STATUS CHART
  const statusTotal =
    memberStatuses.active +
    memberStatuses.pending +
    memberStatuses.expired;

  const activePercent = statusTotal
    ? (memberStatuses.active / statusTotal) * 100
    : 0;

  const pendingPercent = statusTotal
    ? (memberStatuses.pending / statusTotal) * 100
    : 0;

  const planEntries = Object.entries(planCounts);

  const maxPlanCount = Math.max(
    ...planEntries.map(([, count]) => count),
    1
  );

  return (
    <div className="moviq-reports">

      {/* HEADER */}
      <div className="report-header">
        <div className="report-title">
          <BarChart3 size={42} />

          <div>
            <h1>Reports</h1>
            <p>
              View and analyze your gym business performance
            </p>
          </div>
        </div>

        <select
          className="report-select"
          value={period}
          onChange={(e) => setPeriod(e.target.value)}
        >
          <option>This Month</option>
          <option>This Year</option>
          <option>All Time</option>
        </select>
      </div>

      {/* SUMMARY CARDS */}
      <div className="report-cards">

        <div className="report-card">
          <div className="report-card-top">
            <span className="report-icon">
              <Wallet />
            </span>
            Total Revenue
          </div>

          <h2>{money(totalRevenue)}</h2>
          <p>Paid payments only</p>
        </div>

        <div className="report-card">
          <div className="report-card-top">
            <span className="report-icon">
              <CreditCard />
            </span>
            Membership Payments
          </div>

          <h2>{money(membershipRevenue)}</h2>
          <p>Confirmed membership fees</p>
        </div>

        <div className="report-card">
          <div className="report-card-top">
            <span className="report-icon">
              <Dumbbell />
            </span>
            Workout Payments
          </div>

          <h2>{money(workoutRevenue)}</h2>
          <p>Confirmed workout fees</p>
        </div>

        <div className="report-card">
          <div className="report-card-top">
            <span className="report-icon">
              <Users />
            </span>
            Active Members
          </div>

          <h2>{memberStatuses.active}</h2>
          <p>{members.length} registered members</p>
        </div>

      </div>

      {/* CHARTS */}
      <div className="report-grid">

        {/* MEMBERSHIP STATUS */}
        <section className="report-panel">
          <h3>
            <PieChart />
            Membership Status
          </h3>

          <div className="status-content">
            <div
              className="status-donut"
              style={{
                background: `conic-gradient(
                  ${GREEN} 0% ${activePercent}%,
                  #aaaaaa ${activePercent}% ${activePercent + pendingPercent}%,
                  #555555 ${activePercent + pendingPercent}% 100%
                )`,
              }}
            >
              <div className="status-donut-inner">
                <strong>{members.length}</strong>
                <small>Total Members</small>
              </div>
            </div>

            <div className="status-list">

              <div className="status-row">
                <span>
                  <i className="status-dot active-dot" />
                  Active
                </span>

                <strong>{memberStatuses.active}</strong>
              </div>

              <div className="status-row">
                <span>
                  <i className="status-dot pending-dot" />
                  Pending
                </span>

                <strong>{memberStatuses.pending}</strong>
              </div>

              <div className="status-row">
                <span>
                  <i className="status-dot expired-dot" />
                  Expired
                </span>

                <strong>{memberStatuses.expired}</strong>
              </div>

            </div>
          </div>
        </section>

        {/* REVENUE TREND */}
        <section className="report-panel">
          <h3>
            <TrendingUp />
            Revenue Trend
          </h3>

          <div className="revenue-chart">
            {monthlyRevenue.map((item) => (
              <div
                className="chart-column"
                key={item.month}
              >
                <span className="chart-value">
                  {item.amount
                    ? item.amount.toLocaleString()
                    : ""}
                </span>

                <div
                  className="chart-bar"
                  title={money(item.amount)}
                  style={{
                    height: `${Math.max(
                      (item.amount / maxRevenue) * 130,
                      3
                    )}px`,
                  }}
                />

                <span className="chart-month">
                  {item.month}
                </span>
              </div>
            ))}
          </div>
        </section>

      </div>

      {/* RECENT PAYMENTS AND MEMBERSHIP OVERVIEW */}
      <div className="report-bottom">

        {/* RECENT PAYMENTS */}
        <section className="report-panel">
          <h3>
            <CreditCard />
            Recent Payments
          </h3>

          <div className="report-table-wrap">
            <table className="report-table">

              <thead>
                <tr>
                  <th>Date</th>
                  <th>Member</th>
                  <th>Type</th>
                  <th>Amount</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>
                {recentPayments.length > 0 ? (
                  recentPayments.map((payment, index) => (
                    <tr key={payment.id || index}>
                      <td>
                        {getDate(
                          payment.date || payment.createdAt
                        )?.toLocaleDateString() || "—"}
                      </td>

                      <td>{getMemberName(payment)}</td>

                      <td>
                        {payment.paymentType ||
                          payment.type ||
                          "Workout"}
                      </td>

                      <td>{money(payment.amount)}</td>

                      <td>
                        <span
                          className={
                            isPaid(payment)
                              ? "paid-badge"
                              : "pending-badge"
                          }
                        >
                          {payment.status || "Unknown"}
                        </span>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="5" className="empty-report">
                      No payment records found
                    </td>
                  </tr>
                )}
              </tbody>

            </table>
          </div>

          <p className="report-note">
            Pending payments are not included in total revenue.
          </p>
        </section>

        {/* MEMBERSHIP OVERVIEW */}
        <section className="report-panel">
          <h3>
            <Crown />
            Membership Overview
          </h3>

          {planEntries.length > 0 ? (
            planEntries.map(([plan, count]) => (
              <div className="plan-row" key={plan}>
                <div className="plan-info">
                  <span>{plan}</span>
                  <strong>{count}</strong>
                </div>

                <div className="plan-track">
                  <div
                    className="plan-fill"
                    style={{
                      width: `${(count / maxPlanCount) * 100}%`,
                    }}
                  />
                </div>
              </div>
            ))
          ) : (
            <p className="empty-report">
              No membership data available.
            </p>
          )}

          <div className="pending-summary">
            <span>Pending Payments</span>
            <strong>{pendingPayments.length}</strong>
          </div>
        </section>

      </div>
    </div>
  );
}
