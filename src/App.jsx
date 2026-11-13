import PublicLanding from "./PublicLanding";
import { useState, useEffect } from "react";
import TransparentLogo from "./TransparentLogo";
import Members from "./Members";
import Attendance from "./Attendance";
import Payment from "./payment";
import Trainer from "./Trainer";
import Class from "./Class";
import Equipment from "./Equipment";
import Membership from "./Membership";
import Reports from "./Reports";
import { getRecentActivities } from "./activity";
import "./App.css";
import Setting from "./setting";

import {
  House,
  Users,
  Dumbbell,
  CalendarDays,
  ClipboardCheck,
  Crown,
  CreditCard,
  BarChart3,
  Settings,
  LogOut,
  Search,
  Bell,
  ChevronDown,
  ArrowRight,
  CircleDollarSign,
  TrendingUp,
  Clock3,
  UserPlus,
  Wrench,
  CheckCircle,
} from "lucide-react";

// INITIAL MEMBER DATA
const originalMembers = [
  {
    id: 1,
    name: "Abel Mekonnen",
    email: "abel@gmail.com",
    phone: "0912345678",
    gender: "Male",
    dateOfBirth: "2004-05-12",
    address: "",
    trainer: "",
    plan: "Premium",
    startDate: "Oct 12, 2026",
    expiryDate: "Oct 12, 2027",
    joined: "Oct 12, 2026",
    status: "Active",
  },
  {
    id: 2,
    name: "Hana Tesfaye",
    email: "hana@gmail.com",
    phone: "0923456789",
    gender: "Female",
    dateOfBirth: "2001-08-20",
    address: "",
    trainer: "",
    plan: "Standard",
    startDate: "Oct 15, 2026",
    expiryDate: "Oct 15, 2027",
    joined: "Oct 15, 2026",
    status: "Active",
  },
  {
    id: 3,
    name: "Dawit Bekele",
    email: "dawit@gmail.com",
    phone: "0934567890",
    gender: "Male",
    dateOfBirth: "1998-02-14",
    address: "",
    trainer: "",
    plan: "Basic",
    startDate: "Sep 20, 2025",
    expiryDate: "Sep 20, 2026",
    joined: "Sep 20, 2025",
    status: "Expired",
  },
  {
    id: 4,
    name: "Sara Alemu",
    email: "sara@gmail.com",
    phone: "0945678901",
    gender: "Female",
    dateOfBirth: "2003-11-03",
    address: "",
    trainer: "",
    plan: "Premium",
    startDate: "Oct 22, 2026",
    expiryDate: "Oct 22, 2027",
    joined: "Oct 22, 2027",
    status: "Pending",
  },
];

// 50 ADDITIONAL SAMPLE MEMBERS
const sampleNames = [
  "Meron Girma", "Yonas Tadesse", "Rahel Kebede", "Samuel Abebe",
  "Mekdes Worku", "Henok Getachew", "Tigist Alemayehu",
  "Nahom Solomon", "Eden Mulatu", "Biruk Assefa", "Liya Tesfaye",
  "Dawit Hailu", "Selamawit Demissie", "Michael Teshome",
  "Hana Girma", "Natnael Bekele", "Betelhem Fikru", "Abel Tola",
  "Mimi Kassahun", "Robel Daniel", "Feven Yohannes", "Yonatan Desta",
  "Saron Mulugeta", "Fitsum Kebede", "Mahlet Abebe", "Eyob Mekonnen",
  "Martha Worku", "Bereket Alemu", "Ruth Tadesse", "Nardos Girma",
  "Kalkidan Tesfaye", "Nahom Abebe", "Elsa Bekele", "Henok Tola",
  "Meklit Solomon", "Dani Bekele", "Tewodros Assefa",
  "Hirut Getachew", "Abraham Hailu", "Sara Worku", "Yared Kebede",
  "Mahi Demissie", "Fikru Tadesse", "Bethlehem Girma",
  "Kaleb Solomon", "Eyerusalem Abebe", "Mulugeta Desta",
  "Aster Mekonnen", "Daniel Teshome", "Hana Mulatu",
];

const sampleMembers = sampleNames.map((name, index) => {
  const number = index + 1;
  const gender = number % 2 === 0 ? "Female" : "Male";
  const plans = ["Basic", "Standard", "Premium"];
  const statuses = ["Active", "Active", "Active", "Expired", "Pending"];

  const startDate = new Date(2026, index % 10, (index % 27) + 1);
  const expiryDate = new Date(startDate);
  expiryDate.setFullYear(expiryDate.getFullYear() + 1);

  const formatMemberDate = (date) =>
    date.toLocaleDateString("en-US", {
      month: "short",
      day: "2-digit",
      year: "numeric",
    });

  const slug = name.toLowerCase().replace(/\s+/g, ".");

  return {
    id: 1000 + number,
    name,
    email: `${slug}@gmail.com`,
    phone: `09100000${String(number).padStart(2, "0")}`,
    gender,
    dateOfBirth: `${1995 + (index % 10)}-${String(
      (index % 12) + 1
    ).padStart(2, "0")}-${String((index % 27) + 1).padStart(2, "0")}`,
    address: "",
    trainer: "",
    plan: plans[index % plans.length],
    startDate: formatMemberDate(startDate),
    expiryDate: formatMemberDate(expiryDate),
    joined: formatMemberDate(startDate),
    status: statuses[index % statuses.length],
  };
});

const initialMembers = [...originalMembers, ...sampleMembers];

// INITIAL TRAINER DATA
const initialTrainers = [
  {
    id: 1,
    name: "Abebe Tadesse",
    email: "abebe@moviq.com",
    phone: "0911111111",
    gender: "Male",
    specialization: "Strength",
    experience: 5,
    salary: 15000,
    status: "Active",
    photo: "",
    joined: "2025-04-12",
  },
  {
    id: 2,
    name: "Meron Bekele",
    email: "meron@moviq.com",
    phone: "0912222222",
    gender: "Female",
    specialization: "Yoga",
    experience: 4,
    salary: 14000,
    status: "Active",
    photo: "",
    joined: "2025-06-20",
  },
  {
    id: 3,
    name: "Dawit Alemu",
    email: "dawit@moviq.com",
    phone: "0913333333",
    gender: "Male",
    specialization: "Fitness",
    experience: 6,
    salary: 16000,
    status: "Active",
    photo: "",
    joined: "2024-11-08",
  },
  {
    id: 4,
    name: "Sara Mekonnen",
    email: "sara@moviq.com",
    phone: "0914444444",
    gender: "Female",
    specialization: "Pilates",
    experience: 3,
    salary: 13000,
    status: "Active",
    photo: "",
    joined: "2025-08-01",
  },
  {
    id: 5,
    name: "Henok Getachew",
    email: "henok@moviq.com",
    phone: "0915555555",
    gender: "Male",
    specialization: "CrossFit",
    experience: 7,
    salary: 17000,
    status: "Inactive",
    photo: "",
    joined: "2024-07-15",
  },
];

// NAVIGATION
const navigation = [
  { label: "Dashboard", icon: House },
  { label: "Members", icon: Users },
  { label: "Attendance", icon: ClipboardCheck },
  { label: "Trainers", icon: Dumbbell },
  { label: "Classes", icon: CalendarDays },
  { label: "Equipment", icon: Wrench },
  { label: "Memberships", icon: Crown },
  { label: "Payments", icon: CreditCard },
  { label: "Reports", icon: BarChart3 },
  { label: "Settings", icon: Settings },
];

const stats = [
  {
    label: "Total Members",
    change: "+12%",
    icon: Users,
    graph: "M0 25 L12 17 L23 21 L35 12 L47 18 L60 4 L72 9 L85 0",
  },
  {
    label: "Active Members",
    change: "+8%",
    icon: Users,
    graph: "M0 25 L12 18 L23 21 L35 12 L47 17 L60 5 L72 10 L85 0",
  },
  {
    label: "Class Bookings",
    change: "Live total",
    icon: CalendarDays,
    graph: "M0 25 L12 20 L23 13 L35 18 L47 10 L60 14 L72 5 L85 0",
  },
  {
    label: "Total Revenue",
    change: "+16%",
    icon: CircleDollarSign,
    graph: "M0 25 L12 20 L23 22 L35 12 L47 16 L60 7 L72 9 L85 0",
  },
];

const formatActivityTime = (createdAt) => {
  if (!createdAt) return "Time unavailable";

  const activityDate = new Date(createdAt);
  if (Number.isNaN(activityDate.getTime())) return "Time unavailable";

  const difference = Date.now() - activityDate.getTime();
  if (difference < 0) return "Just now";

  const seconds = Math.floor(difference / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);

  if (seconds < 60) return "Just now";
  if (minutes < 60) {
    return `${minutes} minute${minutes === 1 ? "" : "s"} ago`;
  }
  if (hours < 24) {
    return `${hours} hour${hours === 1 ? "" : "s"} ago`;
  }
  if (days === 1) return "Yesterday";
  if (days < 7) return `${days} days ago`;

  return activityDate.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
};

// REVENUE CHART DATA
const getRevenueChartData = (payments, range) => {
  const today = new Date();
  const currentYear = today.getFullYear();
  const currentMonth = today.getMonth();

  const paidPayments = payments.filter((payment) => {
    const amount = Number(payment.amount);

    return (
      payment.status?.toLowerCase() === "paid" &&
      payment.date &&
      Number.isFinite(amount) &&
      amount >= 0
    );
  });

  const parsePaymentDate = (dateString) => {
    if (typeof dateString !== "string") return null;

    const match = dateString.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (!match) return null;

    const year = Number(match[1]);
    const month = Number(match[2]) - 1;
    const day = Number(match[3]);
    const date = new Date(year, month, day);

    if (
      date.getFullYear() !== year ||
      date.getMonth() !== month ||
      date.getDate() !== day
    ) {
      return null;
    }

    return date;
  };

  let labels = [];
  let values = [];
  let previousTotal = 0;

  if (range === "This Year") {
    labels = [
      "Jan", "Feb", "Mar", "Apr", "May", "Jun",
      "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
    ];
    values = Array(12).fill(0);

    paidPayments.forEach((payment) => {
      const date = parsePaymentDate(payment.date);

      if (date && date.getFullYear() === currentYear) {
        values[date.getMonth()] += Number(payment.amount);
      }

      if (date && date.getFullYear() === currentYear - 1) {
        previousTotal += Number(payment.amount);
      }
    });
  } else {
    const daysInMonth = new Date(
      currentYear,
      currentMonth + 1,
      0
    ).getDate();

    labels = Array.from(
      { length: daysInMonth },
      (_, index) => String(index + 1)
    );
    values = Array(daysInMonth).fill(0);

    const previousMonthDate = new Date(
      currentYear,
      currentMonth - 1,
      1
    );

    paidPayments.forEach((payment) => {
      const date = parsePaymentDate(payment.date);

      if (
        date &&
        date.getFullYear() === currentYear &&
        date.getMonth() === currentMonth
      ) {
        values[date.getDate() - 1] += Number(payment.amount);
      }

      if (
        date &&
        date.getFullYear() === previousMonthDate.getFullYear() &&
        date.getMonth() === previousMonthDate.getMonth()
      ) {
        previousTotal += Number(payment.amount);
      }
    });
  }

  const currentTotal = values.reduce(
    (total, amount) => total + amount,
    0
  );

  const maxValue = Math.max(...values, 0);
  const chartMax =
    maxValue === 0
      ? 100
      : Math.ceil(maxValue / 4 / 100) * 100 * 4;

  const points = values.map((value, index) => {
    const x =
      values.length === 1
        ? 150
        : (index / (values.length - 1)) * 300;
    const y = 135 - (value / chartMax) * 130;
    return [x, y];
  });

  const line = points
    .map(([x, y], index) =>
      `${index === 0 ? "M" : "L"}${x} ${y}`
    )
    .join(" ");

  const area =
    points.length > 0
      ? `${line} L300 155 L0 155 Z`
      : "";

  const axisLabels = [3, 2, 1, 0].map(
    (step) => (chartMax / 3) * step
  );

  let growth = null;

  if (previousTotal > 0) {
    growth =
      ((currentTotal - previousTotal) / previousTotal) * 100;
  } else if (currentTotal === 0) {
    growth = 0;
  }

  const visibleLabels =
    range === "This Year"
      ? labels
      : labels.filter((_, index) => {
          const day = index + 1;
          return day === 1 || day % 5 === 0 || day === labels.length;
        });

  return {
    labels,
    visibleLabels,
    values,
    points,
    line,
    area,
    axisLabels,
    currentTotal,
    previousTotal,
    growth,
  };
};

// ATTENDANCE HELPERS
const readDashboardAttendance = () => {
  try {
    const saved = localStorage.getItem("moviqAttendance");
    const parsed = saved ? JSON.parse(saved) : {};

    return parsed && typeof parsed === "object" && !Array.isArray(parsed)
      ? parsed
      : {};
  } catch (error) {
    console.error("Error loading attendance:", error);
    return {};
  }
};

const getDashboardToday = () => {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

// EQUIPMENT HELPERS
const readDashboardEquipment = () => {
  try {
    const saved = localStorage.getItem("moviqEquipment");
    const parsed = saved ? JSON.parse(saved) : [];

    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    console.error("Error loading equipment:", error);
    return [];
  }
};

function MiniGraph({ path }) {
  return (
    <svg
      className="mini-graph"
      viewBox="0 0 85 28"
      preserveAspectRatio="none"
    >
      <defs>
        <linearGradient
          id="miniGraphFill"
          x1="0"
          y1="0"
          x2="0"
          y2="1"
        >
          <stop offset="0%" stopColor="#a9ef26" stopOpacity="0.3" />
          <stop offset="100%" stopColor="#a9ef26" stopOpacity="0" />
        </linearGradient>
      </defs>

      <path
        d={`${path} L85 28 L0 28 Z`}
        fill="url(#miniGraphFill)"
      />

      <path
        d={path}
        fill="none"
        stroke="#a9ef26"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function Login({ onLogin }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();

    const savedPassword =
      localStorage.getItem("moviqAdminPassword") || "Moviq@123";

    if (username.trim() === "admin" && password === savedPassword) {
      sessionStorage.setItem("moviqLoggedIn", "true");
      onLogin();
    } else {
      setError("Incorrect username or password.");
    }
  };

  return (
    <div className="login-page">
      <div className="login-left"></div>

      <div className="login-right">
        <form className="login-form" onSubmit={handleSubmit}>
          <img
            src="/moviq-logo.png"
            alt="MOVIQ Logo"
            className="login-logo"
          />

          <p className="login-tagline">
            MOVE SMARTER. <span>GROW STRONGER.</span>
          </p>

         <h1 className="login-heading">
  <span className="welcome-text">Welcome</span>{" "}
  <span className="back-text">Back!</span>
</h1>

          <p className="login-description">
            Sign in to continue to your dashboard
          </p>

          <div className="login-input-wrapper">
            <span className="login-input-icon">♙</span>
            <input
              type="text"
              value={username}
              onChange={(e) => {
                setUsername(e.target.value);
                setError("");
              }}
              placeholder="Enter username"
              required
            />
          </div>

          <div className="login-input-wrapper">
            <span className="login-input-icon">♙</span>
            <input
              type="password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                setError("");
              }}
              placeholder="Enter password"
              required
            />
          </div>

          {error && <p className="login-error">{error}</p>}

          <button type="submit" className="login-button">
            Login <span>➜</span>
          </button>

          <div className="login-divider">
            <span />
            or
            <span />
          </div>

          <div className="login-footer">
            <span className="login-footer-icon">🏋</span>
            <p>
              Train <i>•</i> Track <i>•</i> Achieve
            </p>
          </div>
        </form>
      </div>
    </div>
  );
}


const loginInputStyle = {
  width: "100%",
  padding: "13px",
  background: "#101210",
  border: "1px solid #393d36",
  borderRadius: "8px",
  color: "#fff",
  boxSizing: "border-box",
  outline: "none"
};

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(
  () => sessionStorage.getItem("moviqLoggedIn") === "true"
);

 const [entryPage, setEntryPage] = useState("choice");

  const [currentPage, setCurrentPage] = useState("Dashboard");
  const [revenueRange, setRevenueRange] = useState("This Year");

  const [recentActivities, setRecentActivities] = useState(() =>
    getRecentActivities()
  );

  const [, setActivityClock] = useState(Date.now());

  // EQUIPMENT STATE
  const [equipment, setEquipment] = useState(readDashboardEquipment);

  useEffect(() => {
    const updateEquipment = (event) => {
      if (Array.isArray(event.detail)) {
        setEquipment(event.detail);
      } else {
        setEquipment(readDashboardEquipment());
      }
    };

    const handleStorageChange = (event) => {
      if (event.key === "moviqEquipment") {
        setEquipment(readDashboardEquipment());
      }
    };

    window.addEventListener(
      "moviqEquipmentUpdated",
      updateEquipment
    );

    window.addEventListener("storage", handleStorageChange);

    return () => {
      window.removeEventListener(
        "moviqEquipmentUpdated",
        updateEquipment
      );
      window.removeEventListener("storage", handleStorageChange);
    };
  }, []);

  useEffect(() => {
    const updateActivities = (event) => {
      if (Array.isArray(event.detail)) {
        setRecentActivities(event.detail);
      } else {
        setRecentActivities(getRecentActivities());
      }
    };

    const interval = window.setInterval(() => {
      setActivityClock(Date.now());
    }, 60000);

    window.addEventListener(
      "moviqActivityUpdated",
      updateActivities
    );

    return () => {
      window.removeEventListener(
        "moviqActivityUpdated",
        updateActivities
      );
      window.clearInterval(interval);
    };
  }, []);
  


  const [trainers, setTrainers] = useState(() => {
    try {
      const savedTrainers = localStorage.getItem("moviqTrainers");

      if (savedTrainers !== null) {
        const parsedTrainers = JSON.parse(savedTrainers);
        if (Array.isArray(parsedTrainers)) return parsedTrainers;
      }

      return initialTrainers;
    } catch (error) {
      console.error("Error loading trainers:", error);
      return initialTrainers;
    }
  });

  const [members, setMembers] = useState(() => {
    try {
      const savedMembers = localStorage.getItem("moviqMembers");
      const seedVersion = localStorage.getItem("moviqMembersSeedVersion");

      if (savedMembers !== null) {
        const parsedMembers = JSON.parse(savedMembers);

        if (Array.isArray(parsedMembers)) {
          if (seedVersion !== "2") {
            const existingIds = new Set(
              parsedMembers.map((member) => member.id)
            );

            const missingMembers = initialMembers.filter(
              (member) => !existingIds.has(member.id)
            );

            localStorage.setItem("moviqMembersSeedVersion", "2");
            return [...parsedMembers, ...missingMembers];
          }

          return parsedMembers;
        }
      }

      localStorage.setItem("moviqMembersSeedVersion", "2");
      return initialMembers;
    } catch (error) {
      console.error("Error loading members:", error);
      return initialMembers;
    }
  });

  const [payments, setPayments] = useState(() => {
    try {
      const savedPayments = localStorage.getItem("moviqPayments");
      const parsedPayments = savedPayments
        ? JSON.parse(savedPayments)
        : [];
      return Array.isArray(parsedPayments) ? parsedPayments : [];
    } catch (error) {
      console.error("Error loading payments:", error);
      return [];
    }
  });

  const [classes, setClasses] = useState(() => {
    try {
      const savedClasses = localStorage.getItem("moviqClasses");
      const parsedClasses = savedClasses
        ? JSON.parse(savedClasses)
        : [];
      return Array.isArray(parsedClasses) ? parsedClasses : [];
    } catch (error) {
      console.error("Error loading classes:", error);
      return [];
    }
  });

  // SHARED ATTENDANCE RECORDS FOR THE DASHBOARD
  const [attendanceRecords, setAttendanceRecords] = useState(
    readDashboardAttendance
  );

  useEffect(() => {
    try {
      localStorage.setItem("moviqMembers", JSON.stringify(members));
    } catch (error) {
      console.error("Error saving members:", error);
    }
  }, [members]);

  useEffect(() => {
    try {
      localStorage.setItem("moviqTrainers", JSON.stringify(trainers));
    } catch (error) {
      console.error("Error saving trainers:", error);
    }
  }, [trainers]);

  useEffect(() => {
    const updatePayments = (event) => {
      if (Array.isArray(event.detail)) {
        setPayments(event.detail);
      }
    };

    window.addEventListener("moviqPaymentsUpdated", updatePayments);

    return () => {
      window.removeEventListener("moviqPaymentsUpdated", updatePayments);
    };
  }, []);

  useEffect(() => {
    const updateClasses = (event) => {
      if (Array.isArray(event.detail)) {
        setClasses(event.detail);
      }
    };

    window.addEventListener("moviqClassesUpdated", updateClasses);

    return () => {
      window.removeEventListener("moviqClassesUpdated", updateClasses);
    };
  }, []);

  // LISTEN FOR ATTENDANCE CHANGES FROM ATTENDANCE.JSX
  useEffect(() => {
    const updateAttendance = (event) => {
      if (event.detail && typeof event.detail === "object") {
        setAttendanceRecords(event.detail);
      } else {
        setAttendanceRecords(readDashboardAttendance());
      }
    };

    const handleStorageChange = (event) => {
      if (event.key === "moviqAttendance") {
        setAttendanceRecords(readDashboardAttendance());
      }
    };

    window.addEventListener(
      "moviqAttendanceUpdated",
      updateAttendance
    );

    window.addEventListener("storage", handleStorageChange);

    return () => {
      window.removeEventListener(
        "moviqAttendanceUpdated",
        updateAttendance
      );
      window.removeEventListener("storage", handleStorageChange);
    };
  }, []);
  if (!isAuthenticated) {

  // ADMIN LOGIN PAGE
  if (entryPage === "admin") {
    return (
      <Login
        onLogin={() => setIsAuthenticated(true)}
      />
    );
  }

  // CUSTOMER REGISTRATION PAGE
  if (entryPage === "member") {
    return (
      <PublicLanding
        onAdminLogin={() => setEntryPage("choice")}
      />
    );
  }

  // FIRST WELCOME PAGE
  return (
    <div className="entry-page">

      <img
        src="/moviq-logo.png"
        alt="MOVIQ Logo"
        className="entry-logo"
      />

      <h1>WELCOME TO MOVIQ</h1>

      <p>MOVE SMARTER. GROW STRONGER.</p>

      <div className="entry-buttons">

        <button
          onClick={() => setEntryPage("admin")}
        >
          Admin Login <ArrowRight size={18} />
        </button>

        <button
          onClick={() => setEntryPage("member")}
        >
          Become a Member <UserPlus size={18} />
        </button>

      </div>

      <span className="entry-footer">
        TRAIN • TRACK • ACHIEVE
      </span>

    </div>
  );
}


  const totalRevenue = payments
    .filter((payment) => payment.status?.toLowerCase() === "paid")
    .reduce(
      (total, payment) => total + Number(payment.amount || 0),
      0
    );

  const revenueChart = getRevenueChartData(
    payments,
    revenueRange
  );

  const revenueGrowthText =
    revenueChart.growth === null
      ? "New"
      : `${revenueChart.growth >= 0 ? "+" : ""}${revenueChart.growth.toFixed(1)}%`;

  const totalClassBookings = classes.reduce(
    (total, classItem) => {
      const bookedMembers = Array.isArray(classItem.bookedMembers)
        ? classItem.bookedMembers
        : [];
      return total + bookedMembers.length;
    },
    0
  );

  const totalMembers = members.length;

  const activeMembers = members.filter(
    (member) => member.status === "Active"
  ).length;

  const expiredMembers = members.filter(
    (member) => member.status === "Expired"
  ).length;

  const pendingMembers = members.filter(
    (member) => member.status === "Pending"
  ).length;

  const activePercentage =
    totalMembers > 0
      ? Math.round((activeMembers / totalMembers) * 100)
      : 0;

  const expiredPercentage =
    totalMembers > 0
      ? Math.round((expiredMembers / totalMembers) * 100)
      : 0;

  const pendingPercentage =
    totalMembers > 0
      ? Math.round((pendingMembers / totalMembers) * 100)
      : 0;

  // DASHBOARD ATTENDANCE CALCULATIONS
  const todayAttendanceKey = getDashboardToday();

  const todayMemberAttendance =
    attendanceRecords[todayAttendanceKey] || {};

  const todayTrainerAttendance =
    attendanceRecords[`trainer_${todayAttendanceKey}`] || {};

  const activeTrainers = trainers.filter(
    (trainer) =>
      String(trainer.status || "Active").toLowerCase() === "active"
  );

  const activePeopleCount =
    activeMembers + activeTrainers.length;

  const memberCheckIns = members.filter((member) => {
    if (member.status !== "Active") return false;

    const personId = String(
      member.id ?? member._id ?? member.email ?? member.name
    );

    return todayMemberAttendance[personId] === "Present";
  }).length;

  const trainerCheckIns = activeTrainers.filter((trainer) => {
    const personId = String(
      trainer.id ?? trainer._id ?? trainer.email ?? trainer.name
    );

    return todayTrainerAttendance[personId] === "Present";
  }).length;

  const todayCheckIns = memberCheckIns + trainerCheckIns;

  const todayAttendanceRate =
    activePeopleCount > 0
      ? Math.round((todayCheckIns / activePeopleCount) * 100)
      : 0;

  // DASHBOARD EQUIPMENT REPORT CALCULATIONS
  const maintenanceAlerts = equipment.filter((item) => {
    const condition = String(
      item.condition || item.status || ""
    ).toLowerCase();

    return (
      condition === "needs maintenance" ||
      condition === "under repair"
    );
  });

  // SHOW UP TO THREE EQUIPMENT ALERTS
  const dashboardEquipment = maintenanceAlerts.slice(0, 3);

  const displayedActivities = [...recentActivities]
    .sort(
      (a, b) =>
        new Date(b.createdAt || 0).getTime() -
        new Date(a.createdAt || 0).getTime()
    )
    .slice(0, 4);

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="brand">
          <img
            src="/moviq-logo.png"
            alt="MOVIQ Logo"
            className="brand-logo"
          />
        </div>

        <nav className="navigation">
          {navigation.map((item) => {
            const Icon = item.icon;

            return (
              <a
                key={item.label}
                href={`#${item.label.toLowerCase()}`}
                className={`nav-link ${
                  currentPage === item.label ? "active" : ""
                }`}
                onClick={(e) => {
                  e.preventDefault();
                  setCurrentPage(item.label);
                }}
              >
                <Icon size={20} strokeWidth={2.3} />
                <span>{item.label}</span>
              </a>
            );
          })}
        </nav>

       <button
  className="nav-link logout"
  onClick={() => {
    sessionStorage.removeItem("moviqLoggedIn");
    setIsAuthenticated(false);
    setCurrentPage("Dashboard");
  }}
>
  <LogOut size={20} />
  <span>Logout</span>
</button>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div className="search-box">
            <Search size={20} />
            <input type="text" placeholder="Search anything..." />
          </div>

          <div className="top-actions">
            <button
              className="notification"
              aria-label="Notifications"
            >
              <Bell size={22} />
              <span className="notification-dot" />
            </button>

            <div className="admin-profile">
              <div className="top-avatar">B</div>
              <div className="profile-info">
                <strong>Bezawit</strong>
                <span>Admin</span>
              </div>
              <ChevronDown size={16} />
            </div>
          </div>
        </header>

        {currentPage === "Dashboard" ? (
          <section className="dashboard" id="dashboard">
            <section className="hero">
              <div className="hero-content">
                <div className="hero-brand">
                  <TransparentLogo
                    src="/moviq-mark.png"
                    alt="MOVIQ dumbbell symbol"
                    className="hero-mark"
                  />
                  <TransparentLogo
                    src="/moviq-wordmark.png"
                    alt="MOVIQ wordmark"
                    className="hero-wordmark"
                  />
                </div>

                <h1 className="hero-welcome">
                  Welcome Back, <span>Admin!</span>
                </h1>

                <p className="hero-subtitle">
                  Here's what's happening at MOVIQ today.
                </p>
              </div>

              <img
                src="/moviq-athlete.png"
                alt="Athlete lifting a dumbbell"
                className="hero-athlete"
              />
            </section>

            <section className="stats-grid">
              {stats.map((stat) => {
                const Icon = stat.icon;

                const statValue =
                  stat.label === "Total Members"
                    ? totalMembers.toLocaleString()
                    : stat.label === "Active Members"
                    ? activeMembers.toLocaleString()
                    : stat.label === "Class Bookings"
                    ? totalClassBookings.toLocaleString()
                    : stat.label === "Total Revenue"
                    ? `Br. ${totalRevenue.toLocaleString("en-US")}`
                    : stat.value;

                return (
                  <div className="stat-card" key={stat.label}>
                    <div className="stat-icon">
                      <Icon size={30} strokeWidth={2.5} />
                    </div>

                    <div className="stat-divider" />

                    <div className="stat-info">
                      <h2>{statValue}</h2>
                      <p>{stat.label}</p>
                      <span className="stat-change">
                        {stat.label === "Class Bookings" ? (
                          stat.change
                        ) : (
                          <>▲ {stat.change}</>
                        )}
                      </span>
                    </div>

                    <div className="stat-graph">
                      <MiniGraph path={stat.graph} />
                    </div>
                  </div>
                );
              })}
            </section>

            <section className="content-grid">
              <div className="panel membership-panel">
                <div className="panel-heading">
                  <h3>
                    <BarChart3 size={21} />
                    Membership Overview
                  </h3>

                  <select defaultValue="This Month">
                    <option>This Month</option>
                    <option>This Year</option>
                  </select>
                </div>

                <div className="membership-content">
                  <div
                    className="donut-chart"
                    style={{
                      background: `conic-gradient(
                        #A9EF26 0% ${activePercentage}%,
                        #ff6565 ${activePercentage}% ${activePercentage + expiredPercentage}%,
                        #e6b94d ${activePercentage + expiredPercentage}% 100%
                      )`,
                    }}
                  >
                    <div>
                      <strong>{activePercentage}%</strong>
                      <span>Active</span>
                    </div>
                  </div>

                  <div className="membership-legend">
                    <p>
                      <i className="dot active-dot" />
                      <span>Active</span>
                      <strong>{activePercentage}%</strong>
                    </p>

                    <p>
                      <i className="dot expired-dot" />
                      <span>Expired</span>
                      <strong>{expiredPercentage}%</strong>
                    </p>

                    <p>
                      <i className="dot pending-dot" />
                      <span>Pending</span>
                      <strong>{pendingPercentage}%</strong>
                    </p>
                  </div>
                </div>
              </div>

              <div className="panel revenue-panel">
                <div className="panel-heading">
                  <h3>
                    <TrendingUp size={21} />
                    Revenue Growth
                  </h3>

                  <select
                    value={revenueRange}
                    onChange={(e) => setRevenueRange(e.target.value)}
                  >
                    <option>This Year</option>
                    <option>This Month</option>
                  </select>
                </div>

                <div className="revenue-chart">
                  <div className="chart-y-labels">
                    {revenueChart.axisLabels.map((value, index) => (
                      <span key={index}>
                        {value >= 1000
                          ? `${(value / 1000).toFixed(
                              value % 1000 === 0 ? 0 : 1
                            )}k`
                          : Math.round(value)}
                      </span>
                    ))}
                  </div>

                  <div className="chart-area">
                    <svg
                      viewBox="0 0 300 155"
                      preserveAspectRatio="none"
                    >
                      <defs>
                        <linearGradient
                          id="revenueFill"
                          x1="0"
                          y1="0"
                          x2="0"
                          y2="1"
                        >
                          <stop
                            offset="0%"
                            stopColor="#a9ef26"
                            stopOpacity=".45"
                          />
                          <stop
                            offset="100%"
                            stopColor="#a9ef26"
                            stopOpacity=".02"
                          />
                        </linearGradient>
                      </defs>

                      {[0, 45, 90, 135].map((y) => (
                        <line
                          key={y}
                          x1="0"
                          y1={y}
                          x2="300"
                          y2={y}
                          stroke="#292d29"
                          strokeWidth="1"
                        />
                      ))}

                      {revenueChart.area && (
                        <path
                          d={revenueChart.area}
                          fill="url(#revenueFill)"
                        />
                      )}

                      {revenueChart.line && (
                        <path
                          d={revenueChart.line}
                          fill="none"
                          stroke="#a9ef26"
                          strokeWidth="3"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      )}

                      {revenueChart.points.map(([x, y], index) => (
                        <circle
                          key={index}
                          cx={x}
                          cy={y}
                          r="3.5"
                          fill="#a9ef26"
                          stroke="#f1f3ef"
                          strokeWidth="1"
                        />
                      ))}
                    </svg>

                    <div className="chart-months">
                      {revenueChart.visibleLabels.map((label) => (
                        <span key={label}>{label}</span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="revenue-growth-summary">
                  <span>
                    Br. {revenueChart.currentTotal.toLocaleString(
                      "en-US",
                      { maximumFractionDigits: 2 }
                    )}
                  </span>

                  <strong
                    className={
                      revenueChart.growth !== null &&
                      revenueChart.growth < 0
                        ? "revenue-negative"
                        : "revenue-positive"
                    }
                  >
                    {revenueGrowthText}
                  </strong>

                  <small>
                    vs previous{" "}
                    {revenueRange === "This Year" ? "year" : "month"}
                  </small>
                </div>
              </div>

              <div className="panel activity-panel">
                <div className="panel-heading">
                  <h3>
                    <Clock3 size={21} />
                    Recent Activity
                  </h3>

                  <button className="view-all">
                    View All <ArrowRight size={15} />
                  </button>
                </div>

                <div className="activity-list">
                  {displayedActivities.length > 0 ? (
                    displayedActivities.map((item) => {
                      const Icon =
                        item.type === "member"
                          ? UserPlus
                          : item.type === "class"
                          ? CalendarDays
                          : item.type === "payment"
                          ? CreditCard
                          : Dumbbell;

                      return (
                        <div
                          className="activity-item"
                          key={item.id}
                        >
                          <span className="activity-icon">
                            <Icon size={17} />
                          </span>

                          <span className="activity-description">
                            {item.action}
                          </span>

                          <time>
                            {formatActivityTime(item.createdAt)}
                          </time>
                        </div>
                      );
                    })
                  ) : (
                    <p className="activity-description">
                      No recent activity yet.
                    </p>
                  )}
                </div>
              </div>

              {/* LIVE ATTENDANCE OVERVIEW */}
              <div className="panel attendance-panel">
                <div className="panel-heading">
                  <h3>
                    <Users size={21} />
                    Attendance Overview
                  </h3>
                </div>

                <div className="attendance-content">
                  <div
                    className="attendance-donut"
                    style={{
                      background: `conic-gradient(
                        #A9EF26 0% ${todayAttendanceRate}%,
                        #292d29 ${todayAttendanceRate}% 100%
                      )`,
                    }}
                  >
                    <div className="attendance-donut-inner">
                      <strong>{todayAttendanceRate}%</strong>
                      <span>Attendance</span>
                    </div>
                  </div>

                  <div className="attendance-details">
                    <span className="attendance-label">
                      Today's Check-ins
                    </span>

                    <h2>
                      {todayCheckIns} / {activePeopleCount}
                    </h2>

                    <p>
                      <strong>Members:</strong> {memberCheckIns}
                      {"  "}
                      <strong>Trainers:</strong> {trainerCheckIns}
                    </p>
                  </div>
                </div>
              </div>

              {/* EQUIPMENT REPORT - TEXT ONLY */}
              
{/* EQUIPMENT MAINTENANCE */}
<div className="panel equipment-panel">
  <div className="panel-heading">
    <h3>
      <Wrench size={21} />
      Equipment Maintenance
    </h3>

    <button
      className="view-all"
      onClick={() => setCurrentPage("Equipment")}
    >
      View All <ArrowRight size={15} />
    </button>
  </div>

  <div className="equipment-content">
    {maintenanceAlerts.length === 0 ? (
      <div className="equipment-empty">
        <CheckCircle size={22} />
        <h4>All Equipment in Good Condition</h4>
        <p>No equipment currently requires maintenance.</p>
      </div>
    ) : (
      <div className="equipment-alert-list">
        {dashboardEquipment.map((item) => {
          const condition = String(
            item.condition || item.status || ""
          ).toLowerCase();

          const isRepair = condition === "under repair";

          return (
            <div
              className="equipment-alert-item"
              key={item.id}
            >
              <div className="equipment-info">
                <h4>{item.name || "Unnamed Equipment"}</h4>

                <p>
                  {item.issue ||
                    item.description ||
                    "Inspection required"}
                </p>
              </div>

              <span
                className={`equipment-status ${
                  isRepair
                    ? "under-repair"
                    : "needs-maintenance"
                }`}
              >
                {item.condition || item.status}
              </span>
            </div>
          );
        })}

        {maintenanceAlerts.length > 3 && (
          <p className="equipment-more">
            +{maintenanceAlerts.length - 3} more equipment alerts
          </p>
        )}
      </div>
    )}
  </div>
</div>

            </section>
          </section>
        ) : currentPage === "Members" ? (
          <Members
            members={members}
            setMembers={setMembers}
          />
        ) : currentPage === "Attendance" ? (
          <Attendance
            members={members}
            trainers={trainers}
          />
        ) : currentPage === "Trainers" ? (
          <Trainer
            trainers={trainers}
            setTrainers={setTrainers}
          />
        ) : currentPage === "Classes" ? (
          <Class
            members={members}
            trainers={trainers}
          />
        ) : currentPage === "Equipment" ? (
          <Equipment />
        ) : currentPage === "Memberships" ? (
          <Membership
    members={members}
    setMembers={setMembers}
  />
        ) : currentPage === "Payments" ? (
          <Payment
            members={members}
            trainers={trainers}
          />
        ) : currentPage === "Reports" ? (
          <Reports
            members={members}
            payments={payments}
          />
            ) : currentPage === "Settings" ? (
          <Setting />
        ) : (
          <section className="dashboard">
            <h2 style={{ color: "#a9ef26", padding: "30px" }}>
              {currentPage} page coming soon
            </h2>
          </section>
        )}
      </main>
    </div>
  );
}

export default App;