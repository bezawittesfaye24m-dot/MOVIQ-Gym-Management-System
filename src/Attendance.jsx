
import { useEffect, useMemo, useState } from "react";
import {
  ClipboardCheck,
  CalendarDays,
  Users,
  UserCheck,
  UserX,
  Download,
  Search,
  Check,
  X,
  Eye,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

const STORAGE_KEY = "moviqAttendance";

const getToday = () => {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const readAttendance = () => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    const parsed = saved ? JSON.parse(saved) : {};
    return parsed && typeof parsed === "object" && !Array.isArray(parsed)
      ? parsed
      : {};
  } catch {
    return {};
  }
};

const getPersonName = (person) =>
  person.name ||
  person.fullName ||
  `${person.firstName || ""} ${person.lastName || ""}`.trim() ||
  "Unnamed Person";

const getMemberPlan = (member) =>
  member.plan || member.membershipPlan || member.package || "Standard";

const getTrainerSpecialization = (trainer) =>
  trainer.specialization ||
  trainer.speciality ||
  trainer.expertise ||
  trainer.role ||
  "Not Specified";

const getPersonStatus = (person) => {
  const status = person.status || person.membershipStatus || "Active";
  return (
    String(status).charAt(0).toUpperCase() +
    String(status).slice(1).toLowerCase()
  );
};

const getPersonId = (person) =>
  String(person.id ?? person._id ?? person.email ?? getPersonName(person));

const getDateRange = (selectedDate, period) => {
  if (!selectedDate) return [];

  const [year, month, day] = selectedDate.split("-").map(Number);
  const selected = new Date(year, month - 1, day);

  if (period === "This Week") {
    const dayOfWeek = selected.getDay();
    const mondayOffset = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
    const monday = new Date(selected);
    monday.setDate(selected.getDate() + mondayOffset);

    return Array.from({ length: 7 }, (_, index) => {
      const date = new Date(monday);
      date.setDate(monday.getDate() + index);

      return [
        date.getFullYear(),
        String(date.getMonth() + 1).padStart(2, "0"),
        String(date.getDate()).padStart(2, "0"),
      ].join("-");
    });
  }

  if (period === "This Month") {
    const daysInMonth = new Date(year, month, 0).getDate();

    return Array.from({ length: daysInMonth }, (_, index) =>
      [
        year,
        String(month).padStart(2, "0"),
        String(index + 1).padStart(2, "0"),
      ].join("-")
    );
  }

  return [selectedDate];
};

export default function Attendance({ members = [], trainers = [] }) {
  const [attendance, setAttendance] = useState(readAttendance);
  const [selectedDate, setSelectedDate] = useState(getToday());
  const [period, setPeriod] = useState("Today");
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedMember, setSelectedMember] = useState(null);
  const [attendanceType, setAttendanceType] = useState("Members");

  const membersList = Array.isArray(members) ? members : [];
  const trainersList = Array.isArray(trainers) ? trainers : [];

  const activeList =
    attendanceType === "Members" ? membersList : trainersList;

  const attendanceKey =
    attendanceType === "Members"
      ? selectedDate
      : `trainer_${selectedDate}`;

  const recordsForDate = attendance[attendanceKey] || {};

  const dateKeys = useMemo(
    () => getDateRange(selectedDate, period),
    [selectedDate, period]
  );

  const recordsByDate = useMemo(
    () =>
      dateKeys.map((date) => {
        const key =
          attendanceType === "Members" ? date : `trainer_${date}`;
        return attendance[key] || {};
      }),
    [attendance, dateKeys, attendanceType]
  );

  const getPersonPeriodAttendance = (personId) => {
    const statuses = recordsByDate.map((records) => records[personId]);

    const presentDays = statuses.filter(
      (status) => status === "Present"
    ).length;

    const absentDays = statuses.filter(
      (status) => status === "Absent"
    ).length;

    return { presentDays, absentDays };
  };

  // Save attendance and notify the Dashboard immediately.
  const updateAttendance = (personId, status) => {
    const updated = {
      ...attendance,
      [attendanceKey]: {
        ...recordsForDate,
        [personId]: status,
      },
    };

    setAttendance(updated);

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    } catch (error) {
      console.error("Error saving attendance:", error);
    }

    window.dispatchEvent(
      new CustomEvent("moviqAttendanceUpdated", {
        detail: updated,
      })
    );
  };

  const filteredMembers = useMemo(() => {
    const search = searchTerm.toLowerCase();

    return activeList.filter((person) =>
      getPersonName(person).toLowerCase().includes(search)
    );
  }, [activeList, searchTerm]);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, selectedDate, attendanceType, period]);

  const presentCount = activeList.filter((person) => {
    const history = getPersonPeriodAttendance(getPersonId(person));
    return history.presentDays > 0;
  }).length;

  const absentCount = activeList.filter((person) => {
    const history = getPersonPeriodAttendance(getPersonId(person));
    return history.presentDays === 0 && history.absentDays > 0;
  }).length;

  const attendanceRate =
    activeList.length > 0
      ? Math.round((presentCount / activeList.length) * 100)
      : 0;

  const pageSize = 5;

  const totalPages = Math.max(
    1,
    Math.ceil(filteredMembers.length / pageSize)
  );

  const safePage = Math.min(currentPage, totalPages);

  const displayedMembers = filteredMembers.slice(
    (safePage - 1) * pageSize,
    safePage * pageSize
  );

  const changePeriod = (value) => {
    setPeriod(value);
    if (value === "Today") {
      setSelectedDate(getToday());
    }
  };

  const getPersonCategory = (person) =>
    attendanceType === "Members"
      ? getMemberPlan(person)
      : getTrainerSpecialization(person);

  const getPeriodLabel = () => {
    if (period === "This Week") return "This Week";
    if (period === "This Month") return "This Month";
    return "Selected Day";
  };

  const getDateRangeLabel = () => {
    if (dateKeys.length === 0) return selectedDate;
    if (dateKeys.length === 1) return dateKeys[0];
    return `${dateKeys[0]} to ${dateKeys[dateKeys.length - 1]}`;
  };

  const exportReport = () => {
    const categoryHeading =
      attendanceType === "Members" ? "Membership Plan" : "Specialization";

    const rows = [
      [
        attendanceType === "Members" ? "Member Name" : "Trainer Name",
        categoryHeading,
        "Status",
        "Selected Date Attendance",
        "Present Days",
        "Absent Days",
        "Period",
      ],
      ...activeList.map((person) => {
        const personId = getPersonId(person);
        const history = getPersonPeriodAttendance(personId);

        return [
          getPersonName(person),
          getPersonCategory(person),
          getPersonStatus(person),
          recordsForDate[personId] || "Not Marked",
          history.presentDays,
          history.absentDays,
          getDateRangeLabel(),
        ];
      }),
    ];

    const csv = rows
      .map((row) =>
        row
          .map((value) => `"${String(value).replace(/"/g, '""')}"`)
          .join(",")
      )
      .join("\n");

    const blob = new Blob([csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = `MOVIQ_${attendanceType}_Attendance_${period.replace(
      /\s+/g,
      "_"
    )}_${selectedDate}.csv`;

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const switchAttendanceType = (type) => {
    setAttendanceType(type);
    setSearchTerm("");
    setCurrentPage(1);
    setSelectedMember(null);
    setPeriod("Today");
    setSelectedDate(getToday());
  };

  return (
    <section className="attendance-page">
      <style>{`
        .attendance-page {
          color: #f5f5f5;
          width: 100%;
        }

        .attendance-banner {
          min-height: 165px;
          padding: 30px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 20px;
          background:
            linear-gradient(90deg, rgba(8,10,10,.96), rgba(8,10,10,.66)),
            url("https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=1600&q=80")
            center 48% / cover;
          border-radius: 14px;
          margin-bottom: 22px;
        }

        .attendance-heading {
          display: flex;
          align-items: center;
          gap: 22px;
        }

        .attendance-heading-icon {
          color: #a9ef26;
          width: 58px;
          height: 58px;
          flex-shrink: 0;
        }

        .attendance-heading h1 {
          font-size: 34px;
          margin: 0 0 8px;
          color: #a9ef26;
        }

        .attendance-heading p {
          margin: 0;
          color: #c4c4c4;
          font-size: 15px;
        }

        .attendance-export {
          background: #a9ef26;
          color: #101010;
          border: 0;
          border-radius: 10px;
          padding: 16px 20px;
          font-weight: 700;
          display: flex;
          align-items: center;
          gap: 9px;
          cursor: pointer;
          transition: background .2s ease;
        }

        .attendance-export:hover,
        .attendance-present:hover {
          background: #bcff45;
        }

        .attendance-tabs {
          display: flex;
          gap: 12px;
          margin-bottom: 22px;
          border-bottom: 1px solid #292c30;
          padding-bottom: 14px;
        }

        .attendance-tabs button {
          display: flex;
          align-items: center;
          gap: 9px;
          padding: 13px 20px;
          border-radius: 9px;
          border: 1px solid #30343a;
          background: #191b1e;
          color: #ccc;
          font-weight: 700;
          cursor: pointer;
          transition: .2s ease;
        }

        .attendance-tabs button:hover {
          border-color: #a9ef26;
          color: #a9ef26;
        }

        .attendance-tabs button.active {
          background: #a9ef26;
          color: #101010;
          border-color: #a9ef26;
        }

        .attendance-stats {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 18px;
          margin-bottom: 38px;
        }

        .attendance-stat {
          background: #191b1e;
          border: 1px solid #292c30;
          border-radius: 14px;
          min-height: 125px;
          padding: 22px;
          display: flex;
          align-items: center;
          gap: 18px;
        }

        .attendance-stat-icon {
          width: 62px;
          height: 62px;
          display: grid;
          place-items: center;
          border-radius: 13px;
          flex-shrink: 0;
        }

        .attendance-stat-icon.green {
          background: rgba(36, 220, 102, .13);
          color: #27df67;
        }

        .attendance-stat-icon.red {
          background: rgba(255, 61, 75, .12);
          color: #ff4050;
        }

        .attendance-stat-icon.lime {
          background: rgba(169, 239, 38, .12);
          color: #a9ef26;
        }

        .attendance-stat-icon.teal {
          background: rgba(33, 210, 165, .12);
          color: #21d2a5;
        }

        .attendance-stat h2 {
          font-size: 32px;
          margin: 0 0 5px;
          color: #ffffff;
        }

        .attendance-stat p {
          color: #c4c4c4;
          margin: 0;
          font-size: 14px;
        }

        .attendance-panel {
          background: #191b1e;
          border: 1px solid #292c30;
          border-radius: 15px;
          padding: 18px;
          overflow: hidden;
        }

        .attendance-panel-top {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 15px;
          flex-wrap: wrap;
          padding: 0 2px 18px;
        }

        .attendance-panel-title {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .attendance-panel-title svg {
          color: #a9ef26;
        }

        .attendance-panel-title h2 {
          font-size: 23px;
          margin: 0;
          color: #a9ef26;
        }

        .attendance-filters {
          display: flex;
          align-items: center;
          gap: 9px;
          flex-wrap: wrap;
        }

        .attendance-date,
        .attendance-filter-btn {
          background: #101214;
          color: #f5f5f5;
          border: 1px solid #30343a;
          border-radius: 10px;
          padding: 13px;
          font-size: 13px;
        }

        .attendance-date {
          color-scheme: dark;
        }

        .attendance-filter-btn {
          cursor: pointer;
          font-weight: 600;
        }

        .attendance-filter-btn.active {
          background: #a9ef26;
          color: #111;
          border-color: #a9ef26;
        }

        .attendance-search {
          display: flex;
          align-items: center;
          gap: 9px;
          background: #101214;
          border: 1px solid #30343a;
          border-radius: 9px;
          padding: 10px 13px;
          margin-bottom: 14px;
          max-width: 300px;
          color: #aaa;
        }

        .attendance-search input {
          background: transparent;
          border: 0;
          outline: none;
          color: white;
          width: 100%;
          min-width: 0;
        }

        .attendance-table-wrap {
          width: 100%;
          overflow-x: auto;
        }

        .attendance-table {
          width: 100%;
          border-collapse: collapse;
          min-width: 760px;
        }

        .attendance-table th {
          background: #25282d;
          text-align: left;
          padding: 17px 14px;
          font-size: 14px;
        }

        .attendance-table td {
          padding: 14px;
          border-bottom: 1px solid #292c30;
          font-size: 14px;
        }

        .attendance-table tbody tr:nth-child(even) {
          background: #151719;
        }

        .attendance-table tbody tr:hover {
          background: #222529;
        }

        .attendance-badge {
          display: inline-block;
          padding: 6px 12px;
          border-radius: 20px;
          font-size: 12px;
          font-weight: 700;
        }

        .attendance-badge.active {
          background: rgba(169,239,38,.16);
          color: #b7f34a;
        }

        .attendance-badge.expired {
          background: rgba(255,61,75,.18);
          color: #ff6874;
        }

        .attendance-badge.pending {
          background: rgba(255,193,7,.2);
          color: #ffd447;
        }

        .attendance-actions {
          display: flex;
          gap: 8px;
          flex-wrap: wrap;
        }

        .attendance-action {
          display: flex;
          align-items: center;
          gap: 5px;
          padding: 8px 11px;
          border-radius: 10px;
          background: transparent;
          cursor: pointer;
          font-size: 12px;
          font-weight: 700;
          white-space: nowrap;
          transition: background .2s ease;
        }

        .attendance-present {
          border: 1px solid #a9ef26;
          color: #a9ef26;
        }

        .attendance-absent {
          border: 1px solid #713039;
          color: #ff5361;
        }

        .attendance-present.selected {
          background: rgba(169,239,38,.2);
        }

        .attendance-absent.selected {
          background: rgba(255,65,80,.17);
        }

        .attendance-view {
          width: 38px;
          height: 36px;
          display: grid;
          place-items: center;
          background: #202327;
          border: 1px solid #383d44;
          border-radius: 8px;
          color: white;
          cursor: pointer;
        }

        .attendance-footer {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 15px;
          padding: 17px 4px 2px;
          flex-wrap: wrap;
        }

        .attendance-pagination {
          display: flex;
          gap: 7px;
        }

        .attendance-pagination button {
          min-width: 34px;
          height: 36px;
          background: #202327;
          border: 1px solid #383d44;
          border-radius: 8px;
          color: white;
          cursor: pointer;
        }

        .attendance-pagination button.active {
          background: #a9ef26;
          color: #111;
          border-color: #a9ef26;
        }

        .attendance-pagination button:disabled {
          opacity: .35;
          cursor: not-allowed;
        }

        .attendance-empty {
          text-align: center;
          padding: 35px !important;
          color: #aaa;
        }

        .attendance-modal-backdrop {
          position: fixed;
          inset: 0;
          background: rgba(0,0,0,.7);
          display: grid;
          place-items: center;
          z-index: 9999;
          padding: 20px;
        }

        .attendance-modal {
          width: 100%;
          max-width: 390px;
          background: #1b1e21;
          border: 1px solid #373b40;
          border-radius: 14px;
          padding: 24px;
        }

        .attendance-modal h3 {
          margin-top: 0;
          color: #a9ef26;
        }

        .attendance-modal p {
          color: #ccc;
          line-height: 1.7;
        }

        .attendance-modal button {
          background: #a9ef26;
          color: #111;
          border: 0;
          border-radius: 8px;
          padding: 10px 20px;
          cursor: pointer;
          font-weight: 700;
        }

        @media (max-width: 1000px) {
          .attendance-stats {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
        }

        @media (max-width: 600px) {
          .attendance-banner {
            padding: 20px;
            align-items: flex-start;
            flex-direction: column;
          }

          .attendance-heading h1 {
            font-size: 27px;
          }

          .attendance-stats {
            grid-template-columns: 1fr;
            gap: 12px;
          }

          .attendance-stat {
            min-height: 100px;
          }

          .attendance-panel {
            padding: 12px;
          }

          .attendance-panel-title h2 {
            font-size: 19px;
          }

          .attendance-tabs button {
            flex: 1;
            justify-content: center;
            padding: 12px 8px;
            font-size: 12px;
          }
        }
      `}</style>

      <div className="attendance-banner">
        <div className="attendance-heading">
          <ClipboardCheck className="attendance-heading-icon" size={58} />

          <div>
            <h1>Attendance</h1>
            <p>
              Track and manage{" "}
              {attendanceType === "Members" ? "member" : "trainer"} attendance
            </p>
          </div>
        </div>

        <button className="attendance-export" onClick={exportReport}>
          <CalendarDays size={19} />
          Export Report
          <Download size={17} />
        </button>
      </div>

      <div className="attendance-tabs">
        <button
          className={attendanceType === "Members" ? "active" : ""}
          onClick={() => switchAttendanceType("Members")}
        >
          <Users size={18} />
          Members Attendance
        </button>

        <button
          className={attendanceType === "Trainers" ? "active" : ""}
          onClick={() => switchAttendanceType("Trainers")}
        >
          <UserCheck size={18} />
          Trainers Attendance
        </button>
      </div>

      <div className="attendance-stats">
        <div className="attendance-stat">
          <div className="attendance-stat-icon green">
            <UserCheck size={34} />
          </div>
          <div>
            <h2>{presentCount}</h2>
            <p>People Present ({getPeriodLabel()})</p>
          </div>
        </div>

        <div className="attendance-stat">
          <div className="attendance-stat-icon red">
            <UserX size={34} />
          </div>
          <div>
            <h2>{absentCount}</h2>
            <p>People Absent ({getPeriodLabel()})</p>
          </div>
        </div>

        <div className="attendance-stat">
          <div className="attendance-stat-icon lime">
            <CalendarDays size={34} />
          </div>
          <div>
            <h2>{attendanceRate}%</h2>
            <p>Attendance Rate</p>
          </div>
        </div>

        <div className="attendance-stat">
          <div className="attendance-stat-icon teal">
            <Users size={34} />
          </div>
          <div>
            <h2>{activeList.length}</h2>
            <p>
              Total {attendanceType === "Members" ? "Members" : "Trainers"}
            </p>
          </div>
        </div>
      </div>

      <div className="attendance-panel">
        <div className="attendance-panel-top">
          <div className="attendance-panel-title">
            <CalendarDays size={30} />
            <h2>
              Mark {attendanceType === "Members" ? "Member" : "Trainer"}{" "}
              Attendance
            </h2>
          </div>

          <div className="attendance-filters">
            <input
              className="attendance-date"
              type="date"
              value={selectedDate}
              onChange={(e) => {
                setSelectedDate(e.target.value);
                setPeriod("");
              }}
            />

            {["Today", "This Week", "This Month"].map((item) => (
              <button
                key={item}
                className={`attendance-filter-btn ${
                  period === item ? "active" : ""
                }`}
                onClick={() => changePeriod(item)}
              >
                {item}
              </button>
            ))}
          </div>
        </div>

        <div className="attendance-search">
          <Search size={18} />
          <input
            type="text"
            placeholder={`Search ${attendanceType.toLowerCase()}...`}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <div className="attendance-table-wrap">
          <table className="attendance-table">
            <thead>
              <tr>
                <th>#</th>
                <th>
                  {attendanceType === "Members" ? "Member Name" : "Trainer Name"}
                </th>
                <th>
                  {attendanceType === "Members" ? "Plan" : "Specialization"}
                </th>
                <th>Status</th>
                <th>Attendance for {selectedDate}</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {displayedMembers.length > 0 ? (
                displayedMembers.map((person, index) => {
                  const personId = getPersonId(person);
                  const personAttendance = recordsForDate[personId] || "";
                  const personStatus = getPersonStatus(person);
                  const statusClass = personStatus.toLowerCase();

                  return (
                    <tr key={personId}>
                      <td>{(safePage - 1) * pageSize + index + 1}</td>
                      <td>{getPersonName(person)}</td>
                      <td>{getPersonCategory(person)}</td>
                      <td>
                        <span
                          className={`attendance-badge ${
                            statusClass === "active"
                              ? "active"
                              : statusClass === "expired"
                              ? "expired"
                              : "pending"
                          }`}
                        >
                          {personStatus}
                        </span>
                      </td>
                      <td>
                        <div className="attendance-actions">
                          <button
                            className={`attendance-action attendance-present ${
                              personAttendance === "Present" ? "selected" : ""
                            }`}
                            onClick={() =>
                              updateAttendance(personId, "Present")
                            }
                          >
                            <Check size={15} />
                            Present
                          </button>

                          <button
                            className={`attendance-action attendance-absent ${
                              personAttendance === "Absent" ? "selected" : ""
                            }`}
                            onClick={() =>
                              updateAttendance(personId, "Absent")
                            }
                          >
                            <X size={15} />
                            Absent
                          </button>
                        </div>
                      </td>
                      <td>
                        <button
                          className="attendance-view"
                          title={`View ${
                            attendanceType === "Members" ? "member" : "trainer"
                          }`}
                          onClick={() => setSelectedMember(person)}
                        >
                          <Eye size={19} />
                        </button>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan="6" className="attendance-empty">
                    {activeList.length === 0
                      ? `No ${attendanceType.toLowerCase()} found. Add them first.`
                      : `No ${attendanceType.toLowerCase()} match your search.`}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="attendance-footer">
          <span>
            Showing{" "}
            {filteredMembers.length === 0
              ? 0
              : (safePage - 1) * pageSize + 1}{" "}
            to {Math.min(safePage * pageSize, filteredMembers.length)} of{" "}
            {filteredMembers.length} {attendanceType.toLowerCase()}
          </span>

          <div className="attendance-pagination">
            <button
              disabled={safePage === 1}
              onClick={() => setCurrentPage(safePage - 1)}
            >
              <ChevronLeft size={17} />
            </button>

            {Array.from({ length: totalPages }, (_, index) => index + 1)
              .slice(0, 5)
              .map((page) => (
                <button
                  key={page}
                  className={safePage === page ? "active" : ""}
                  onClick={() => setCurrentPage(page)}
                >
                  {page}
                </button>
              ))}

            <button
              disabled={safePage === totalPages}
              onClick={() => setCurrentPage(safePage + 1)}
            >
              <ChevronRight size={17} />
            </button>
          </div>
        </div>
      </div>

      {selectedMember && (
        <div
          className="attendance-modal-backdrop"
          onClick={() => setSelectedMember(null)}
        >
          <div
            className="attendance-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <h3>
              {attendanceType === "Members"
                ? "Member Details"
                : "Trainer Details"}
            </h3>

            <p>
              <strong>Name:</strong> {getPersonName(selectedMember)}
              <br />
              <strong>
                {attendanceType === "Members" ? "Plan:" : "Specialization:"}
              </strong>{" "}
              {getPersonCategory(selectedMember)}
              <br />
              <strong>Status:</strong> {getPersonStatus(selectedMember)}
              <br />
              <strong>Attendance:</strong>{" "}
              {recordsForDate[getPersonId(selectedMember)] || "Not Marked"}
              <br />
              <strong>Date:</strong> {selectedDate}
              <br />
              <strong>{getPeriodLabel()}:</strong> {getDateRangeLabel()}
              <br />
              <strong>Present Days:</strong>{" "}
              {getPersonPeriodAttendance(
                getPersonId(selectedMember)
              ).presentDays}
              <br />
              <strong>Absent Days:</strong>{" "}
              {getPersonPeriodAttendance(
                getPersonId(selectedMember)
              ).absentDays}
            </p>

            <button onClick={() => setSelectedMember(null)}>
              Close
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
