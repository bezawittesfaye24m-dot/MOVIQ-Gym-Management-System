
import { useEffect, useState } from "react";
import { logActivity } from "./activity";

import {
  Search,
  UserPlus,
  Users,
  MoreHorizontal,
  Filter,
  CalendarDays,
  UserCheck,
  UserX,
  TrendingUp,
  TrendingDown,
  Download,
  Package,
  ShoppingCart,
  X,
  Eye,
  Pencil,
  Trash2,
} from "lucide-react";

import "./Members.css";

// DATE HELPERS
const formatDate = (date) => {
  if (!date) return "";

  const parsedDate = new Date(`${date}T00:00:00`);

  if (Number.isNaN(parsedDate.getTime())) return "";

  return parsedDate.toLocaleDateString("en-US", {
    month: "short",
    day: "2-digit",
    year: "numeric",
  });
};

const calculateAge = (dateOfBirth) => {
  if (!dateOfBirth) return "—";

  const birthDate = new Date(`${dateOfBirth}T00:00:00`);

  if (Number.isNaN(birthDate.getTime())) return "—";

  const today = new Date();

  let age = today.getFullYear() - birthDate.getFullYear();

  const birthdayHasPassed =
    today.getMonth() > birthDate.getMonth() ||
    (today.getMonth() === birthDate.getMonth() &&
      today.getDate() >= birthDate.getDate());

  if (!birthdayHasPassed) age--;

  return age;
};

const toInputDate = (date) => {
  if (!date) return "";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return "";

  const year = parsedDate.getFullYear();
  const month = String(parsedDate.getMonth() + 1).padStart(2, "0");
  const day = String(parsedDate.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

// 50 ADDITIONAL DEMO MEMBERS
const additionalMembers = [
  ["Yonas Girma", "yonas@gmail.com", "0911111111", "Male", "1999-04-10", "Standard", "2026-10-01", "2027-10-01", "Active"],
  ["Meron Getachew", "meron@gmail.com", "0922222222", "Female", "2002-06-15", "Premium", "2026-09-10", "2027-09-10", "Active"],
  ["Samuel Tadesse", "samuel@gmail.com", "0933333333", "Male", "1997-12-05", "Basic", "2025-08-01", "2026-08-01", "Expired"],
  ["Rahel Abebe", "rahel@gmail.com", "0944444444", "Female", "2000-03-21", "Standard", "2026-10-05", "2027-10-05", "Active"],
  ["Mekdes Worku", "mekdes@gmail.com", "0955555555", "Female", "2001-07-18", "Basic", "2026-10-10", "2027-10-10", "Pending"],
  ["Henok Solomon", "henok@gmail.com", "0966666666", "Male", "1996-09-09", "Premium", "2026-10-02", "2027-10-02", "Active"],
  ["Bethlehem Dawit", "bethlehem@gmail.com", "0977777777", "Female", "2003-01-25", "Standard", "2025-07-15", "2026-07-15", "Expired"],
  ["Fikru Alemayehu", "fikru@gmail.com", "0988888888", "Male", "1995-05-30", "Basic", "2026-10-12", "2027-10-12", "Active"],
  ["Tigist Kassa", "tigist@gmail.com", "0910101010", "Female", "1999-10-11", "Premium", "2026-10-14", "2027-10-14", "Active"],
  ["Biruk Assefa", "biruk@gmail.com", "0920202020", "Male", "2002-02-19", "Standard", "2026-10-16", "2027-10-16", "Pending"],
  ["Eden Mulugeta", "eden@gmail.com", "0930303030", "Female", "2004-08-08", "Basic", "2025-06-01", "2026-06-01", "Expired"],
  ["Natnael Haile", "natnael@gmail.com", "0940404040", "Male", "1998-11-22", "Premium", "2026-10-18", "2027-10-18", "Active"],
  ["Liya Daniel", "liya@gmail.com", "0950505050", "Female", "2001-04-17", "Standard", "2026-10-19", "2027-10-19", "Active"],
  ["Abraham Tola", "abraham@gmail.com", "0960606060", "Male", "1997-07-07", "Basic", "2026-10-20", "2027-10-20", "Pending"],
  ["Martha Girma", "martha@gmail.com", "0970707070", "Female", "2000-12-12", "Premium", "2025-05-10", "2026-05-10", "Expired"],
  ["Robel Tesfaye", "robel@gmail.com", "0980808080", "Male", "2003-03-03", "Standard", "2026-10-21", "2027-10-21", "Active"],
  ["Selamawit Bekele", "selamawit@gmail.com", "0911112222", "Female", "1998-06-06", "Basic", "2026-10-22", "2027-10-22", "Active"],
  ["Mulugeta Kebede", "mulugeta@gmail.com", "0922223333", "Male", "1994-01-14", "Premium", "2026-10-23", "2027-10-23", "Pending"],
  ["Hirut Fikadu", "hirut@gmail.com", "0933334444", "Female", "2002-09-29", "Standard", "2025-04-01", "2026-04-01", "Expired"],
  ["Daniyal Mohammed", "daniyal@gmail.com", "0944445555", "Male", "2000-02-02", "Basic", "2026-10-24", "2027-10-24", "Active"],
  ["Mimi Yilma", "mimi@gmail.com", "0955556666", "Female", "2003-05-05", "Premium", "2026-10-25", "2027-10-25", "Active"],
  ["Kalkidan Girma", "kalkidan@gmail.com", "0966667777", "Female", "2001-01-19", "Standard", "2026-10-26", "2027-10-26", "Active"],
  ["Tewodros Abate", "tewodros@gmail.com", "0977778888", "Male", "1996-08-13", "Basic", "2025-03-10", "2026-03-10", "Expired"],
  ["Frehiwot Alemu", "frehiwot@gmail.com", "0988889999", "Female", "1999-11-27", "Premium", "2026-10-27", "2027-10-27", "Pending"],
  ["Abel Tesfaye", "abel.t@gmail.com", "0912121212", "Male", "2002-04-04", "Standard", "2026-10-28", "2027-10-28", "Active"],
  ["Saron Worku", "saron@gmail.com", "0923232323", "Female", "2004-07-16", "Basic", "2026-10-29", "2027-10-29", "Active"],
  ["Mekonnen Desta", "mekonnen@gmail.com", "0934343434", "Male", "1995-10-20", "Premium", "2025-02-01", "2026-02-01", "Expired"],
  ["Eyerusalem Tadesse", "eyerusalem@gmail.com", "0945454545", "Female", "2000-08-23", "Standard", "2026-10-30", "2027-10-30", "Active"],
  ["Yared Fanta", "yared@gmail.com", "0956565656", "Male", "1998-03-15", "Basic", "2026-10-31", "2027-10-31", "Pending"],
  ["Almaz Bekele", "almaz@gmail.com", "0967676767", "Female", "1997-12-01", "Premium", "2026-11-01", "2027-11-01", "Active"],
  ["Nahom Assefa", "nahom@gmail.com", "0978787878", "Male", "2003-06-21", "Standard", "2025-01-15", "2026-01-15", "Expired"],
  ["Rahel Solomon", "rahel.s@gmail.com", "0989898989", "Female", "2001-02-28", "Basic", "2026-11-01", "2027-11-01", "Active"],
  ["Yonatan Worku", "yonatan@gmail.com", "0913131313", "Male", "1999-09-17", "Premium", "2026-11-02", "2027-11-02", "Active"],
  ["Bethlehem Kassa", "bethlehem.k@gmail.com", "0924242424", "Female", "2002-10-10", "Standard", "2026-11-02", "2027-11-02", "Pending"],
  ["Fitsum Haile", "fitsum@gmail.com", "0935353535", "Male", "1996-04-26", "Basic", "2025-01-01", "2026-01-01", "Expired"],
  ["Mahi Abebe", "mahi@gmail.com", "0946464646", "Female", "2004-12-03", "Premium", "2026-11-02", "2027-11-02", "Active"],
  ["Biniam Girma", "biniam@gmail.com", "0957575757", "Male", "1997-01-08", "Standard", "2026-11-02", "2027-11-02", "Active"],
  ["Hana Mulu", "hana.m@gmail.com", "0968686868", "Female", "2000-05-13", "Basic", "2026-11-02", "2027-11-02", "Pending"],
  ["Dawit Tola", "dawit.t@gmail.com", "0979797979", "Male", "1994-07-24", "Premium", "2025-01-20", "2026-01-20", "Expired"],
  ["Selam Hailu", "selam@gmail.com", "0980809090", "Female", "2003-09-14", "Standard", "2026-11-02", "2027-11-02", "Active"],
  ["Henok Kebede", "henok.k@gmail.com", "0914141414", "Male", "1998-12-30", "Basic", "2026-11-02", "2027-11-02", "Active"],
  ["Eden Tesfaye", "eden.t@gmail.com", "0925252525", "Female", "2001-03-09", "Premium", "2025-01-05", "2026-01-05", "Expired"],
  ["Robel Abate", "robel.a@gmail.com", "0936363636", "Male", "2002-08-18", "Standard", "2026-11-02", "2027-11-02", "Active"],
  ["Martha Desta", "martha.d@gmail.com", "0947474747", "Female", "1999-06-25", "Basic", "2026-11-02", "2027-11-02", "Pending"],
  ["Samuel Abebe", "samuel.a@gmail.com", "0958585858", "Male", "1995-02-16", "Premium", "2026-11-02", "2027-11-02", "Active"],
  ["Tigist Solomon", "tigist.s@gmail.com", "0969696969", "Female", "2002-11-11", "Standard", "2025-01-10", "2026-01-10", "Expired"],
  ["Desta Girma", "desta@gmail.com", "0970707071", "Male", "1998-05-19", "Basic", "2026-10-08", "2027-10-08", "Active"],
  ["Saba Mekonnen", "saba@gmail.com", "0980808081", "Female", "2001-09-22", "Premium", "2026-10-11", "2027-10-11", "Active"],
  ["Kebede Tola", "kebede@gmail.com", "0919191919", "Male", "1996-03-12", "Standard", "2025-02-12", "2026-02-12", "Expired"],
  ["Hana Girma", "hana.g@gmail.com", "0929292929", "Female", "2003-04-28", "Basic", "2026-10-20", "2027-10-20", "Pending"],
];

// EXPORT INITIAL DATA FOR APP.JSX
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
    joined: "Oct 22, 2026",
    status: "Pending",
  },
];

export const initialMembers = [
  ...originalMembers,
  ...additionalMembers.map((item, index) => ({
    id: index + 5,
    name: item[0],
    email: item[1],
    phone: item[2],
    gender: item[3],
    dateOfBirth: item[4],
    address: "",
    trainer: "",
    plan: item[5],
    startDate: formatDate(item[6]),
    expiryDate: formatDate(item[7]),
    joined: formatDate(item[6]),
    status: item[8],
  })),
];

// GYM ACCESSORIES
const accessories = [
  {
    id: 1,
    name: "Dumbbells",
    price: "Br. 4,000",
    image: "/Dumbbells.png",
  },
  {
    id: 2,
    name: "Resistance Bands",
    price: "Br. 3,000",
    image: "/Resistance Bands.png",
  },
  {
    id: 3,
    name: "Yoga Mat",
    price: "Br. 2,500",
    image: "/yoga-mat.png",
  },
  {
    id: 4,
    name: "Kettlebells",
    price: "Br. 3,000",
    image: "/Kettlebells.png",
  },
  {
    id: 5,
    name: "Shaker Bottle",
    price: "Br. 1,000",
    image: "/Shaker-bottle.png",
  },
  {
    id: 6,
    name: "Gym Gloves",
    price: "Br. 1,200",
    image: "/gym-gloves.png",
  },
];

function Members({ members = [], setMembers }) {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [planFilter, setPlanFilter] = useState("All");
  const [cartItems, setCartItems] = useState([]);

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [activeMenu, setActiveMenu] = useState(null);
  const [selectedMember, setSelectedMember] = useState(null);
  const [editingMemberId, setEditingMemberId] = useState(null);
 // CUSTOMER REGISTRATION REQUESTS
const APPLICATION_STORAGE_KEY = "moviqPendingApplications";

const [applications, setApplications] = useState(() => {
  try {
    const saved = JSON.parse(
      localStorage.getItem(APPLICATION_STORAGE_KEY) || "[]"
    );

    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
});

const [selectedApplication, setSelectedApplication] = useState(null);

// Refresh requests when a customer registers
useEffect(() => {
  const refreshApplications = () => {
    try {
      const saved = JSON.parse(
        localStorage.getItem(APPLICATION_STORAGE_KEY) || "[]"
      );

      setApplications(Array.isArray(saved) ? saved : []);
    } catch {
      setApplications([]);
    }
  };

  window.addEventListener("moviqApplicationsUpdated", refreshApplications);
  window.addEventListener("storage", refreshApplications);

  return () => {
    window.removeEventListener("moviqApplicationsUpdated", refreshApplications);
    window.removeEventListener("storage", refreshApplications);
  };
}, []);

// ACCEPT OR REJECT CUSTOMER APPLICATIONS
const updateApplicationStatus = (applicationId, newStatus) => {
  const updatedApplications = applications.map((application) =>
    String(application.id) === String(applicationId)
      ? { ...application, status: newStatus }
      : application
  );

  setApplications(updatedApplications);

  localStorage.setItem(
    APPLICATION_STORAGE_KEY,
    JSON.stringify(updatedApplications)
  );

  window.dispatchEvent(new Event("moviqApplicationsUpdated"));

  if (selectedApplication?.id === applicationId) {
    setSelectedApplication({
      ...selectedApplication,
      status: newStatus,
    });
  }

  logActivity({
    type: "member",
    action: `Registration ${newStatus.toLowerCase()}: ${
      applications.find(
        (application) =>
          String(application.id) === String(applicationId)
      )?.fullName || "New applicant"
    }`,
  });
};
  const emptyMember = {
    name: "",
    email: "",
    phone: "",
    gender: "",
    dateOfBirth: "",
    address: "",
    plan: "",
    startDate: "",
    expiryDate: "",
    trainer: "",
  };

  const [newMember, setNewMember] = useState({ ...emptyMember });

  const handleNewMemberChange = (e) => {
    const { name, value } = e.target;

    setNewMember((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const openAddMemberModal = () => {
    setEditingMemberId(null);
    setNewMember({ ...emptyMember });
    setIsAddModalOpen(true);
  };

  const closeAddMemberModal = () => {
    setIsAddModalOpen(false);
    setNewMember({ ...emptyMember });
    setEditingMemberId(null);
  };

  // ADD OR UPDATE MEMBER
  const handleAddMember = (e) => {
    e.preventDefault();
    if (!newMember.plan) {
  alert("Please select a membership plan.");
  return;
}

    if (!newMember.name.trim() || !newMember.phone.trim()) {
      alert("Please enter the member's name and phone number.");
      return;
    }

    if (!newMember.startDate) {
      alert("Please select a membership start date.");
      return;
    }

    if (
      newMember.expiryDate &&
      newMember.expiryDate < newMember.startDate
    ) {
      alert("Expiry date cannot be earlier than the start date.");
      return;
    }

    const memberData = {
      name: newMember.name.trim(),
      email: newMember.email.trim(),
      phone: newMember.phone.trim(),
      gender: newMember.gender,
      dateOfBirth: newMember.dateOfBirth,
      address: newMember.address.trim(),
      trainer: newMember.trainer.trim(),
      plan: newMember.plan,
      startDate: formatDate(newMember.startDate),
      expiryDate: formatDate(newMember.expiryDate),
    };

    if (editingMemberId !== null) {
      setMembers((previous) =>
        previous.map((member) =>
          member.id === editingMemberId
            ? { ...member, ...memberData }
            : member
        )
      );
    } else {
      const memberToAdd = {
        id: Date.now(),
        ...memberData,
        joined: formatDate(newMember.startDate),
        status: "pending",
      };

      setMembers((previous) => [...previous, memberToAdd]);

      logActivity({
        type: "member",
        action: `New member registered: ${memberToAdd.name}`,
      });
    }

    closeAddMemberModal();
  };

  const handleViewMember = (member) => {
    setSelectedMember(member);
    setActiveMenu(null);
  };

  const handleEditMember = (member) => {
    setEditingMemberId(member.id);

    setNewMember({
      name: member.name || "",
      email: member.email || "",
      phone: member.phone || "",
      gender: member.gender || "",
      dateOfBirth: member.dateOfBirth || "",
      address: member.address || "",
      plan: member.plan || "",
      startDate: toInputDate(member.startDate),
      expiryDate: toInputDate(member.expiryDate),
      trainer: member.trainer || "",
    });

    setActiveMenu(null);
    setIsAddModalOpen(true);
  };

  const handleDeleteMember = (member) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete ${member.name}?`
    );

    if (!confirmed) return;

    setMembers((previous) =>
      previous.filter((item) => item.id !== member.id)
    );

    setActiveMenu(null);

    if (selectedMember?.id === member.id) {
      setSelectedMember(null);
    }
  };

  // SEARCH AND FILTER MEMBERS
  const filteredMembers = members.filter((member) => {
    const searchText = search.toLowerCase();

    const matchesSearch =
      (member.name || "").toLowerCase().includes(searchText) ||
      (member.email || "").toLowerCase().includes(searchText) ||
      (member.phone || "").includes(search);

    const matchesStatus =
      filter === "All" || member.status === filter;

    const matchesPlan =
      planFilter === "All" || member.plan === planFilter;

    return matchesSearch && matchesStatus && matchesPlan;
  });

  // EXPORT MEMBERS TO CSV
  const exportMembers = () => {
    const headers = [
      "#",
      "Member",
      "Email",
      "Phone",
      "Gender",
      "Age",
      "Address",
      "Plan",
      "Start Date",
      "Expiry Date",
      "Trainer",
      "Status",
    ];

    const rows = filteredMembers.map((member, index) => [
      index + 1,
      member.name,
      member.email,
      member.phone,
      member.gender,
      calculateAge(member.dateOfBirth),
      member.address,
      member.plan,
      member.startDate,
      member.expiryDate,
      member.trainer,
      member.status,
    ]);

    const escapeCSV = (value) =>
      `"${String(value ?? "").replace(/"/g, '""')}"`;

    const csvContent = [
      headers.map(escapeCSV).join(","),
      ...rows.map((row) => row.map(escapeCSV).join(",")),
    ].join("\n");

    const blob = new Blob(["\uFEFF" + csvContent], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "moviq-members.csv";
    link.click();

    URL.revokeObjectURL(url);
  };

  // MEMBERS JOINED THIS MONTH
  const thisMonth = members.filter((member) => {
    if (!member.joined) return false;

    const date = new Date(member.joined);
    const now = new Date();

    return (
      !Number.isNaN(date.getTime()) &&
      date.getMonth() === now.getMonth() &&
      date.getFullYear() === now.getFullYear()
    );
  }).length;

  // ADD ACCESSORY TO CART
  const addToCart = (itemId) => {
    setCartItems((current) =>
      current.includes(itemId) ? current : [...current, itemId]
    );
  };

  return (
    <section className="members-page">

      {/* PAGE HEADING */}
      <div
        className="members-heading"
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
          textAlign: "left",
          width: "100%",
          margin: "0 0 20px 0",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
          <Users size={36} color="#A9EF26" strokeWidth={2.2} />

          <div style={{ textAlign: "left" }}>
            <h1
              style={{
                color: "#FFFFFF",
                textAlign: "left",
                margin: 0,
                fontSize: "30px",
                fontWeight: 800,
              }}
            >
              <span style={{ color: "#FFFFFF" }}>Members </span>
              <span style={{ color: "#A9EF26" }}>Managements</span>
            </h1>

            <p
              style={{
                color: "#929292",
                textAlign: "left",
                margin: "6px 0 0",
                fontSize: "13px",
              }}
            >
              Manage your gym members and their memberships.
            </p>
          </div>
        </div>

        <button className="add-member-btn" onClick={openAddMemberModal}>
          <UserPlus size={18} />
          Add New Member
        </button>
      </div>
      {/* NEW CUSTOMER REGISTRATION REQUESTS */}
<section
  style={{
    background: "#171717",
    border: "1px solid #303030",
    borderRadius: "12px",
    padding: "20px",
    marginBottom: "22px",
  }}
>
  <div
    style={{
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      flexWrap: "wrap",
      gap: "12px",
      marginBottom: "18px",
    }}
  >
    <div>
      <h2 style={{ color: "#FFFFFF", margin: 0, fontSize: "20px" }}>
        New Registration Requests
      </h2>

      <p style={{ color: "#999", fontSize: "13px", margin: "6px 0 0" }}>
        Review customers who registered through the MOVIQ website.
      </p>
    </div>

    <span
      style={{
        background: "rgba(169,239,38,0.12)",
        color: "#A9EF26",
        padding: "7px 12px",
        borderRadius: "20px",
        fontSize: "13px",
        fontWeight: 600,
      }}
    >
      {applications.filter((item) => item.status === "Pending").length} Pending
    </span>
  </div>

  <div style={{ overflowX: "auto" }}>
    <table style={{ width: "100%", borderCollapse: "collapse", minWidth: "650px" }}>
      <thead>
        <tr style={{ borderBottom: "1px solid #333", textAlign: "left" }}>
          <th style={{ padding: "12px", color: "#999" }}>Customer</th>
          <th style={{ padding: "12px", color: "#999" }}>Phone</th>
          <th style={{ padding: "12px", color: "#999" }}>Plan</th>
          <th style={{ padding: "12px", color: "#999" }}>Submitted</th>
          <th style={{ padding: "12px", color: "#999" }}>Status</th>
          <th style={{ padding: "12px", color: "#999" }}>Actions</th>
        </tr>
      </thead>

      <tbody>
        {applications.map((application) => (
          <tr
            key={application.id}
            style={{ borderBottom: "1px solid #2c2c2c" }}
          >
            <td style={{ padding: "14px 12px", color: "#FFFFFF" }}>
              <strong>{application.fullName}</strong>
              <div style={{ color: "#999", fontSize: "12px", marginTop: "4px" }}>
                {application.email}
              </div>
            </td>

            <td style={{ padding: "14px 12px", color: "#ccc" }}>
              {application.phone}
            </td>

            <td style={{ padding: "14px 12px", color: "#ccc" }}>
              {application.planName}
            </td>

            <td style={{ padding: "14px 12px", color: "#ccc" }}>
              {application.submittedAt
                ? new Date(application.submittedAt).toLocaleDateString()
                : "—"}
            </td>

            <td style={{ padding: "14px 12px" }}>
              <span
                style={{
                  color:
                    application.status === "Approved"
                      ? "#A9EF26"
                      : application.status === "Rejected"
                      ? "#ff7777"
                      : "#f2c66d",
                  fontWeight: 600,
                  fontSize: "13px",
                }}
              >
                {application.status || "Pending"}
              </span>
            </td>

            <td style={{ padding: "14px 12px" }}>
              <div style={{ display: "flex", gap: "7px", flexWrap: "wrap" }}>
                <button
                  type="button"
                  onClick={() => setSelectedApplication(application)}
                  style={{
                    padding: "7px 10px",
                    borderRadius: "6px",
                    border: "1px solid #555",
                    background: "transparent",
                    color: "#FFFFFF",
                    cursor: "pointer",
                  }}
                >
                  <Eye size={14} /> Details
                </button>

                {application.status === "Pending" && (
                  <>
                    <button
                      type="button"
                      onClick={() =>
                        updateApplicationStatus(application.id, "Approved")
                      }
                      style={{
                        padding: "7px 10px",
                        border: "none",
                        borderRadius: "6px",
                        background: "#A9EF26",
                        color: "#111",
                        fontWeight: 600,
                        cursor: "pointer",
                      }}
                    >
                      Accept
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        updateApplicationStatus(application.id, "Rejected")
                      }
                      style={{
                        padding: "7px 10px",
                        border: "1px solid #d45b5b",
                        borderRadius: "6px",
                        background: "transparent",
                        color: "#ff7777",
                        cursor: "pointer",
                      }}
                    >
                      Reject
                    </button>
                  </>
                )}
              </div>
            </td>
          </tr>
        ))}

        {applications.length === 0 && (
          <tr>
            <td
              colSpan="6"
              style={{
                padding: "28px",
                textAlign: "center",
                color: "#999",
              }}
            >
              No registration requests yet.
            </td>
          </tr>
        )}
      </tbody>
    </table>
  </div>
</section>

      {/* SUMMARY CARDS */}
      <div className="member-summary">

        <div className="member-summary-card">
          <div className="summary-top">
            <span className="summary-icon"><Users /></span>
            <h2>{members.length.toLocaleString()}</h2>
          </div>

          <div className="summary-bottom">
            <div className="summary-info">
              <p>Total Members</p>
              <span className="summary-change positive">
                <TrendingUp size={13} /> +12.5%
              </span>
            </div>

            <svg className="summary-graph" viewBox="0 0 120 48">
              <defs>
                <linearGradient id="graphFill1" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#A9EF26" stopOpacity=".4" />
                  <stop offset="100%" stopColor="#A9EF26" stopOpacity="0" />
                </linearGradient>
              </defs>
              <path d="M2 36 C18 32 20 17 36 25 S57 34 72 16 S96 23 118 4 L118 48 L2 48 Z" fill="url(#graphFill1)" />
              <path d="M2 36 C18 32 20 17 36 25 S57 34 72 16 S96 23 118 4" fill="none" stroke="#A9EF26" strokeWidth="2.5" strokeLinecap="round" />
            </svg>
          </div>
        </div>

        <div className="member-summary-card">
          <div className="summary-top">
            <span className="summary-icon"><UserCheck /></span>
            <h2>{members.filter((m) => m.status === "Active").length}</h2>
          </div>

          <div className="summary-bottom">
            <div className="summary-info">
              <p>Active Members</p>
              <span className="summary-change positive">
                <TrendingUp size={13} /> +8.2%
              </span>
            </div>

            <svg className="summary-graph" viewBox="0 0 120 48">
              <defs>
                <linearGradient id="graphFill2" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#A9EF26" stopOpacity=".4" />
                  <stop offset="100%" stopColor="#A9EF26" stopOpacity="0" />
                </linearGradient>
              </defs>
              <path d="M2 35 C18 30 25 24 38 27 S58 31 72 17 S96 18 118 4 L118 48 L2 48 Z" fill="url(#graphFill2)" />
              <path d="M2 35 C18 30 25 24 38 27 S58 31 72 17 S96 18 118 4" fill="none" stroke="#A9EF26" strokeWidth="2.5" strokeLinecap="round" />
            </svg>
          </div>
        </div>

        <div className="member-summary-card">
          <div className="summary-top">
            <span className="summary-icon"><UserX /></span>
            <h2>{members.filter((m) => m.status === "Expired").length}</h2>
          </div>

          <div className="summary-bottom">
            <div className="summary-info">
              <p>Expired Members</p>
              <span className="summary-change negative">
                <TrendingDown size={13} /> -4.3%
              </span>
            </div>

            <svg className="summary-graph" viewBox="0 0 120 48">
              <defs>
                <linearGradient id="graphFill3" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#A9EF26" stopOpacity=".4" />
                  <stop offset="100%" stopColor="#A9EF26" stopOpacity="0" />
                </linearGradient>
              </defs>
              <path d="M2 7 C18 12 22 18 38 15 S58 24 72 22 S96 32 118 39 L118 48 L2 48 Z" fill="url(#graphFill3)" />
              <path d="M2 7 C18 12 22 18 38 15 S58 24 72 22 S96 32 118 39" fill="none" stroke="#A9EF26" strokeWidth="2.5" strokeLinecap="round" />
            </svg>
          </div>
        </div>

        <div className="member-summary-card">
          <div className="summary-top">
            <span className="summary-icon"><CalendarDays /></span>
            <h2>{thisMonth}</h2>
          </div>

          <div className="summary-bottom">
            <div className="summary-info">
              <p>This Month</p>
              <span className="summary-change positive">
                <TrendingUp size={13} /> +15.0%
              </span>
            </div>

            <svg className="summary-graph" viewBox="0 0 120 48">
              <defs>
                <linearGradient id="graphFill4" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#A9EF26" stopOpacity=".4" />
                  <stop offset="100%" stopColor="#A9EF26" stopOpacity="0" />
                </linearGradient>
              </defs>
              <path d="M2 37 C18 30 23 34 38 26 S58 30 72 16 S96 20 118 3 L118 48 L2 48 Z" fill="url(#graphFill4)" />
              <path d="M2 37 C18 30 23 34 38 26 S58 30 72 16 S96 20 118 3" fill="none" stroke="#A9EF26" strokeWidth="2.5" strokeLinecap="round" />
            </svg>
          </div>
        </div>
      </div>

      {/* MEMBERS TABLE */}
      <div className="members-table-panel">

        <div className="members-controls">
          <div className="member-search">
            <Search size={18} />
            <input
              type="text"
              placeholder="Search members by name, phone or email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="member-filter">
            <Filter size={16} />
            <select value={filter} onChange={(e) => setFilter(e.target.value)}>
              <option value="All">All Status</option>
              <option value="Active">Active</option>
              <option value="Expired">Expired</option>
              <option value="Pending">Pending</option>
            </select>
          </div>

          <div className="member-filter">
            <select value={planFilter} onChange={(e) => setPlanFilter(e.target.value)}>
              <option value="All">All Plans</option>
              <option value="Premium">Premium</option>
              <option value="Standard">Standard</option>
              <option value="Basic">Basic</option>
            </select>
          </div>

          <button className="export-btn" onClick={exportMembers}>
            <Download size={17} />
            Export
          </button>
        </div>

        <div className="members-table-scroll">
          <table className="members-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Member</th>
                <th>Phone</th>
                <th>Gender</th>
                <th>Age</th>
                <th>Plan</th>
                <th>Start Date</th>
                <th>Expiry Date</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {filteredMembers.map((member, index) => (
                <tr key={member.id}>
                  <td className="member-number">{index + 1}</td>

                  <td>
                    <div className="member-name-cell">
                      <div className="member-avatar">
                        {(member.name || "?").charAt(0).toUpperCase()}
                      </div>

                      <div className="member-details">
                        <strong>{member.name}</strong>
                        <span>{member.email || "—"}</span>
                      </div>
                    </div>
                  </td>

                  <td>{member.phone || "—"}</td>

                  <td>
                    {member.gender ? (
                      <span className={`member-gender ${member.gender === "Male" ? "male" : member.gender === "Female" ? "female" : ""}`}>
                        {member.gender}
                      </span>
                    ) : "—"}
                  </td>

                  <td>{calculateAge(member.dateOfBirth)}</td>
                  <td>{member.plan || "—"}</td>
                  <td>{member.startDate || "—"}</td>
                  <td>{member.expiryDate || "—"}</td>

                  <td>
                    <span className={`member-status ${(member.status || "Pending").toLowerCase()}`}>
                      {member.status || "Pending"}
                    </span>
                  </td>

                  <td>
                    <div className="member-action-wrapper">
                      <button
                        className="member-action-btn"
                        aria-label={`Actions for ${member.name}`}
                        type="button"
                        onClick={() => setActiveMenu(activeMenu === member.id ? null : member.id)}
                      >
                        <MoreHorizontal size={20} />
                      </button>

                      {activeMenu === member.id && (
                        <div className="member-action-menu">
                          <button type="button" onClick={() => handleViewMember(member)}>
                            <Eye size={16} />
                            View Details
                          </button>

                          <button type="button" onClick={() => handleEditMember(member)}>
                            <Pencil size={16} />
                            Edit Member
                          </button>

                          <button type="button" className="delete-action" onClick={() => handleDeleteMember(member)}>
                            <Trash2 size={16} />
                            Delete Member
                          </button>
                        </div>
                      )}
                    </div>
                  </td>
                </tr>
              ))}

              {filteredMembers.length === 0 && (
                <tr>
                  <td colSpan="10" className="no-members">
                    No members found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* GYM ACCESSORIES */}
      <section className="gym-accessories">
        <div className="accessories-heading">
          <div className="accessories-title">
            <Package size={24} color="#A9EF26" />
            <h2>Gym Accessories</h2>
          </div>

          <p>Premium fitness accessories for your best performance.</p>
        </div>

        <div className="accessories-grid">
          {accessories.map((item) => {
            const isAdded = cartItems.includes(item.id);

            return (
              <div className="accessory-card" key={item.id}>
                <div className="accessory-image">
                  <img src={item.image} alt={item.name} />
                </div>

                <h3>{item.name}</h3>
                <p className="accessory-price">{item.price}</p>
                <span className="accessory-stock">In Stock</span>

                <button className="add-to-cart-btn" onClick={() => addToCart(item.id)}>
                  <ShoppingCart size={14} />
                  {isAdded ? "Added ✓" : "Add to Cart"}
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* ADD OR EDIT MEMBER MODAL */}
      {isAddModalOpen && (
        <div className="member-modal-overlay" onClick={closeAddMemberModal}>
          <div className="member-modal" onClick={(e) => e.stopPropagation()}>
            <div className="member-modal-header">
              <div>
                <h2>{editingMemberId !== null ? "Edit Member" : "Add New Member"}</h2>
                <p>Enter the member's personal and membership details.</p>
              </div>

              <button type="button" className="member-modal-close" onClick={closeAddMemberModal} aria-label="Close form">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleAddMember}>
              <div className="member-form-section">
                <h3>Personal Information</h3>

                <div className="member-form-grid">
                  <div className="member-form-group">
                    <label>Full Name *</label>
                    <input type="text" name="name" value={newMember.name} onChange={handleNewMemberChange} placeholder="Enter full name" required />
                  </div>

                  <div className="member-form-group">
                    <label>Email Address *</label>
                    <input type="email" name="email" value={newMember.email} onChange={handleNewMemberChange} placeholder="example@gmail.com" required />
                  </div>

                  <div className="member-form-group">
                    <label>Phone Number *</label>
                    <input type="tel" name="phone" value={newMember.phone} onChange={handleNewMemberChange} placeholder="09XXXXXXXX" required />
                  </div>

                  <div className="member-form-group">
                    <label>Gender</label>
                    <select name="gender" value={newMember.gender} onChange={handleNewMemberChange}>
                      <option value="">Select gender</option>
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                      <option value="Prefer not to say">Prefer not to say</option>
                    </select>
                  </div>

                  <div className="member-form-group">
                    <label>Date of Birth</label>
                    <input type="date" name="dateOfBirth" value={newMember.dateOfBirth} max={new Date().toISOString().split("T")[0]} onChange={handleNewMemberChange} />
                  </div>

                  <div className="member-form-group">
                    <label>Age</label>
                    <input type="text" value={newMember.dateOfBirth ? calculateAge(newMember.dateOfBirth) : "Calculated automatically"} readOnly />
                  </div>

                  <div className="member-form-group full-width">
                    <label>Address</label>
                    <input type="text" name="address" value={newMember.address} onChange={handleNewMemberChange} placeholder="Enter address" />
                  </div>
                </div>
              </div>

              <div className="member-form-section">
                <h3>Membership Information</h3>

                <div className="member-form-grid">
                  <div className="member-form-group">
                    <label>Membership Plan *</label>
                    <select name="plan" value={newMember.plan} onChange={handleNewMemberChange} required>
                      <option value="">Select plan</option>
                      <option value="Basic">Basic</option>
                      <option value="Standard">Standard</option>
                      <option value="Premium">Premium</option>
                    </select>
                  </div>

                  <div className="member-form-group">
                    <label>Assigned Trainer</label>
                    <input type="text" name="trainer" value={newMember.trainer} onChange={handleNewMemberChange} placeholder="Enter trainer name" />
                  </div>

                  <div className="member-form-group">
                    <label>Membership Start Date *</label>
                    <input type="date" name="startDate" value={newMember.startDate} onChange={handleNewMemberChange} required />
                  </div>

                  <div className="member-form-group">
                    <label>Membership Expiry Date (Optional)</label>
                    <input type="date" name="expiryDate" value={newMember.expiryDate} min={newMember.startDate || undefined} onChange={handleNewMemberChange} />
                  </div>
                </div>
              </div>

              <div className="member-modal-actions">
                <button type="button" className="member-cancel-btn" onClick={closeAddMemberModal}>
                  Cancel
                </button>

                <button type="submit" className="member-save-btn">
                  {editingMemberId !== null ? (
                    <>
                      <Pencil size={17} />
                      Update Member
                    </>
                  ) : (
                    <>
                      <UserPlus size={17} />
                      Save Member
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* VIEW MEMBER DETAILS MODAL */}
      {selectedMember && (
        <div className="member-modal-overlay" onClick={() => setSelectedMember(null)}>
          <div className="member-modal view-member-modal" onClick={(e) => e.stopPropagation()}>
            <div className="member-modal-header">
              <div>
                <h2>Member Details</h2>
                <p>Complete member information.</p>
              </div>

              <button type="button" className="member-modal-close" onClick={() => setSelectedMember(null)} aria-label="Close details">
                <X size={20} />
              </button>
            </div>

            <div className="member-view-content">
              <div className="member-view-profile">
                <div className="member-avatar">
                  {(selectedMember.name || "?").charAt(0).toUpperCase()}
                </div>

                <div>
                  <h3>{selectedMember.name}</h3>
                  <span>{selectedMember.email || "—"}</span>
                </div>
              </div>

              <div className="member-view-grid">
                <div><label>Phone Number</label><p>{selectedMember.phone || "—"}</p></div>
                <div><label>Gender</label><p>{selectedMember.gender || "—"}</p></div>
                <div><label>Age</label><p>{calculateAge(selectedMember.dateOfBirth)}</p></div>
                <div><label>Date of Birth</label><p>{selectedMember.dateOfBirth || "—"}</p></div>
                <div><label>Address</label><p>{selectedMember.address || "—"}</p></div>
                <div><label>Membership Plan</label><p>{selectedMember.plan || "—"}</p></div>
                <div><label>Assigned Trainer</label><p>{selectedMember.trainer || "—"}</p></div>
                <div><label>Start Date</label><p>{selectedMember.startDate || "—"}</p></div>
                <div><label>Expiry Date</label><p>{selectedMember.expiryDate || "Not provided"}</p></div>
                <div><label>Status</label><p>{selectedMember.status || "—"}</p></div>
              </div>
            </div>

            <div className="member-modal-actions">
              <button type="button" className="member-cancel-btn" onClick={() => setSelectedMember(null)}>
                Close
              </button>

              <button
                type="button"
                className="member-save-btn"
                onClick={() => {
                  const member = selectedMember;
                  setSelectedMember(null);
                  handleEditMember(member);
                }}
              >
                <Pencil size={17} />
                Edit Member
              </button>
            </div>
          </div>
        </div>
      )}
            {/* CUSTOMER REGISTRATION DETAILS */}
      {selectedApplication && (
        <div
          className="member-modal-overlay"
          onClick={() => setSelectedApplication(null)}
        >
          <div
            className="member-modal view-member-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="member-modal-header">
              <div>
                <h2>Registration Request Details</h2>
                <p>Review the customer's submitted information.</p>
              </div>

              <button
                type="button"
                className="member-modal-close"
                onClick={() => setSelectedApplication(null)}
              >
                <X size={20} />
              </button>
            </div>

            <div className="member-view-content">
              <div className="member-view-profile">
                <div className="member-avatar">
                  {(selectedApplication.fullName || "?")
                    .charAt(0)
                    .toUpperCase()}
                </div>

                <div>
                  <h3>{selectedApplication.fullName}</h3>
                  <span>{selectedApplication.email}</span>
                </div>
              </div>

              <div className="member-view-grid">
                <div>
                  <label>Full Name</label>
                  <p>{selectedApplication.fullName || "—"}</p>
                </div>

                <div>
                  <label>Phone Number</label>
                  <p>{selectedApplication.phone || "—"}</p>
                </div>

                <div>
                  <label>Email Address</label>
                  <p>{selectedApplication.email || "—"}</p>
                </div>

                <div>
                  <label>Gender</label>
                  <p>{selectedApplication.sex || "—"}</p>
                </div>

                <div>
                  <label>Age</label>
                  <p>{selectedApplication.age ?? "—"}</p>
                </div>

                <div>
                  <label>Membership Plan</label>
                  <p>{selectedApplication.planName || "—"}</p>
                </div>

                <div>
                  <label>Plan Price</label>
                  <p>
                    Br. {Number(selectedApplication.planPrice || 0).toLocaleString()}
                  </p>
                </div>

                <div>
                  <label>Plan Duration</label>
                  <p>{selectedApplication.planDuration || "—"} month(s)</p>
                </div>

                <div>
                  <label>Registration Date</label>
                  <p>
                    {selectedApplication.submittedAt
                      ? new Date(
                          selectedApplication.submittedAt
                        ).toLocaleString()
                      : "—"}
                  </p>
                </div>

                <div>
                  <label>Request Status</label>
                  <p>{selectedApplication.status || "Pending"}</p>
                </div>
              </div>
            </div>

            <div className="member-modal-actions">
              <button
                type="button"
                className="member-cancel-btn"
                onClick={() => setSelectedApplication(null)}
              >
                Close
              </button>

              {selectedApplication.status === "Pending" && (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      updateApplicationStatus(
                        selectedApplication.id,
                        "Rejected"
                      );
                      setSelectedApplication(null);
                    }}
                    style={{
                      padding: "10px 16px",
                      border: "1px solid #d45b5b",
                      borderRadius: "7px",
                      background: "transparent",
                      color: "#ff7777",
                      cursor: "pointer",
                    }}
                  >
                    Reject
                  </button>

                  <button
                    type="button"
                    className="member-save-btn"
                    onClick={() => {
                      updateApplicationStatus(
                        selectedApplication.id,
                        "Approved"
                      );
                      setSelectedApplication(null);
                    }}
                  >
                    Accept Registration
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}

    </section>
  );
}

export default Members;
