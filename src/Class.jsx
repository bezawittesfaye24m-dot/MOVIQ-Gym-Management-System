
import { useEffect, useMemo, useState } from "react";
import {
  Plus, CalendarDays, Users, Clock, CheckCircle, Search, Eye, Pencil,
  Trash2, X, UserRound, CalendarCheck, UserPlus, UserMinus, Ban,
} from "lucide-react";
import { logActivity } from "./activity";
import "./Class.css";

const STORAGE_KEY = "moviqClasses";

const classOptions = {
  "Yoga Class": [
    "Relaxation, flexibility and balance.",
    "Improve flexibility through guided yoga exercises.",
  ],
  "HIIT Training": [
    "High intensity interval training.",
    "Short, intense workouts with recovery periods.",
  ],
  "Strength Training": [
    "Build strength and improve fitness.",
    "Develop muscle strength using resistance exercises.",
  ],
  Pilates: [
    "Improve posture, flexibility and core strength.",
    "Low-impact exercises focused on balance and control.",
  ],
  Zumba: [
    "An energetic dance fitness class.",
    "Dance-based cardio workout with music.",
  ],
  Cardio: [
    "Improve cardiovascular fitness and endurance.",
    "Improve stamina through aerobic exercises.",
  ],
  CrossFit: [
    "Functional fitness combining strength and conditioning.",
    "A varied workout combining strength and endurance.",
  ],
  Other: [],
};

const emptyForm = {
  name: "",
  customName: "",
  description: "",
  customDescription: "",
  trainerId: "",
  date: "",
  startTime: "",
  endTime: "",
  maxMembers: "20",
  selectedMemberIds: [],
};

function getMemberId(member) {
  return String(member?.id ?? member?._id ?? member?.email ?? member?.phone ?? "");
}

function getTrainerId(trainer) {
  return String(trainer?.id ?? trainer?._id ?? trainer?.email ?? trainer?.phone ?? "");
}

function getMemberName(member) {
  return member?.name || member?.fullName ||
    `${member?.firstName || ""} ${member?.lastName || ""}`.trim() ||
    "Unnamed Member";
}

function getTrainerName(trainer) {
  return trainer?.name || trainer?.fullName ||
    `${trainer?.firstName || ""} ${trainer?.lastName || ""}`.trim() ||
    "Unknown Trainer";
}

function getBookedMembers(classItem) {
  return Array.isArray(classItem?.bookedMembers) ? classItem.bookedMembers : [];
}

function getBookedCount(classItem) {
  return getBookedMembers(classItem).length;
}

function getTodayString() {
  const today = new Date();
  return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
}

function formatDate(date) {
  if (!date) return "—";
  return new Date(`${date}T00:00:00`).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function formatTime(time) {
  if (!time) return "—";
  const [hour, minute] = time.split(":").map(Number);
  const date = new Date();
  date.setHours(hour, minute, 0, 0);
  return date.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  });
}

function getClassStatus(classItem) {
  if (classItem.status === "Cancelled") return "Cancelled";
  if (classItem.date < getTodayString()) return "Completed";

  const booked = getBookedCount(classItem);
  const capacity = Number(classItem.maxMembers || 0);

  if (capacity > 0 && booked >= capacity) return "Full";
  if (classItem.date > getTodayString()) return "Upcoming";

  const now = new Date();
  const [hour, minute] = (classItem.endTime || "23:59").split(":").map(Number);
  const end = new Date();
  end.setHours(hour, minute, 0, 0);

  return now >= end ? "Completed" : "Active";
}

function makeBookedMember(member) {
  return {
    id: getMemberId(member),
    name: getMemberName(member),
    email: member.email || "",
    phone: member.phone || "",
  };
}

function getSavedClasses() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return [];
    const parsed = JSON.parse(saved);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function Class({ trainers = [], members = [] }) {
  const [classes, setClasses] = useState(getSavedClasses);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [notice, setNotice] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [selectedClass, setSelectedClass] = useState(null);
  const [memberToAdd, setMemberToAdd] = useState("");
  const [formMemberToAdd, setFormMemberToAdd] = useState("");

  // SAVE CLASSES AND NOTIFY THE DASHBOARD WHENEVER THEY CHANGE.
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(classes));

    window.dispatchEvent(
      new CustomEvent("moviqClassesUpdated", {
        detail: classes,
      })
    );
  }, [classes]);

  // Keep the open details modal synchronized with the saved class.
  useEffect(() => {
    if (!selectedClass) return;

    const latest = classes.find(
      item => String(item.id) === String(selectedClass.id)
    );

    setSelectedClass(latest || null);
  }, [classes]);

  const activeTrainers = trainers.filter(
    trainer => (trainer.status || "Active").toLowerCase() === "active"
  );

  const sortedUpcoming = useMemo(() => {
    return classes
      .filter(item =>
        ["Upcoming", "Active", "Full"].includes(getClassStatus(item))
      )
      .sort((a, b) =>
        a.date.localeCompare(b.date) ||
        a.startTime.localeCompare(b.startTime)
      );
  }, [classes]);

  const filteredClasses = useMemo(() => {
    return classes.filter(item => {
      const search = searchTerm.toLowerCase();

      const matchesSearch =
        item.name?.toLowerCase().includes(search) ||
        item.description?.toLowerCase().includes(search) ||
        item.trainerName?.toLowerCase().includes(search);

      const matchesStatus =
        statusFilter === "All" || getClassStatus(item) === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [classes, searchTerm, statusFilter]);

  const statusCounts = useMemo(() => {
    const counts = {
      Upcoming: 0,
      Active: 0,
      Completed: 0,
      Full: 0,
      Cancelled: 0,
    };

    classes.forEach(item => {
      counts[getClassStatus(item)] += 1;
    });

    return counts;
  }, [classes]);

  const totalBookings = classes.reduce(
    (sum, item) => sum + getBookedCount(item),
    0
  );

  const totalAvailableSlots = classes.reduce((sum, item) => {
    if (["Cancelled", "Completed"].includes(getClassStatus(item))) return sum;

    return sum + Math.max(
      0,
      Number(item.maxMembers || 0) - getBookedCount(item)
    );
  }, 0);

  const activeClassCount = classes.filter(
    item => getClassStatus(item) === "Active"
  ).length;

  function updateForm(field, value) {
    setForm(previous => ({ ...previous, [field]: value }));
  }

  function resetForm() {
    setForm(emptyForm);
    setEditingId(null);
    setFormMemberToAdd("");
  }

  function openNewClass() {
    resetForm();
    setNotice("");

    document.getElementById("class-create-form")?.scrollIntoView({
      behavior: "smooth",
      block: "center",
    });
  }

  function handleClassNameChange(value) {
    const descriptions = classOptions[value] || [];

    setForm(previous => ({
      ...previous,
      name: value,
      customName: value === "Other" ? previous.customName : "",
      description: descriptions[0] || "",
      customDescription: "",
    }));
  }

  function addMemberToForm() {
    if (!formMemberToAdd) {
      setNotice("Please choose a member first.");
      return;
    }

    const id = String(formMemberToAdd);

    if (form.selectedMemberIds.includes(id)) return;

    if (form.selectedMemberIds.length >= Number(form.maxMembers || 20)) {
      setNotice("This class has reached its maximum capacity.");
      return;
    }

    updateForm("selectedMemberIds", [
      ...form.selectedMemberIds,
      id,
    ]);

    setFormMemberToAdd("");
    setNotice("");
  }

  function removeMemberFromForm(memberId) {
    updateForm(
      "selectedMemberIds",
      form.selectedMemberIds.filter(id => id !== String(memberId))
    );
  }

  function handleSaveClass(event) {
    event.preventDefault();
    setNotice("");

    const finalName = form.name === "Other"
      ? form.customName.trim()
      : form.name.trim();

    const finalDescription = form.name === "Other"
      ? form.customDescription.trim()
      : form.description.trim();

    if (
      !finalName ||
      !finalDescription ||
      !form.trainerId ||
      !form.date ||
      !form.startTime ||
      !form.endTime ||
      !form.maxMembers
    ) {
      setNotice("Please complete all required fields.");
      return;
    }

    if (form.date < getTodayString()) {
      setNotice("Please choose today or a future date.");
      return;
    }

    if (form.endTime <= form.startTime) {
      setNotice("End time must be later than start time.");
      return;
    }

    const capacity = Number(form.maxMembers);

    if (!Number.isInteger(capacity) || capacity < 1) {
      setNotice("Maximum members must be at least 1.");
      return;
    }

    if (form.selectedMemberIds.length > capacity) {
      setNotice("Selected members cannot exceed the class capacity.");
      return;
    }

    const trainer = trainers.find(
      item => getTrainerId(item) === String(form.trainerId)
    );

    if (!trainer || (trainer.status || "Active").toLowerCase() !== "active") {
      setNotice("Please select an active trainer.");
      return;
    }

    const selectedMembers = members
      .filter(member => form.selectedMemberIds.includes(getMemberId(member)))
      .map(makeBookedMember);

    if (selectedMembers.length !== form.selectedMemberIds.length) {
      setNotice("One or more selected members are unavailable. Please select them again.");
      return;
    }

    const previousClass = classes.find(
      item => String(item.id) === String(editingId)
    );

    const classData = {
      id: editingId || Date.now(),
      name: finalName,
      description: finalDescription,
      trainerId: getTrainerId(trainer),
      trainerName: getTrainerName(trainer),
      date: form.date,
      startTime: form.startTime,
      endTime: form.endTime,
      maxMembers: capacity,
      bookedMembers: selectedMembers,
      status: previousClass?.status === "Cancelled" ? "Cancelled" : "Active",
    };

    if (editingId) {
      setClasses(previous =>
        previous.map(item =>
          String(item.id) === String(editingId) ? classData : item
        )
      );
      setNotice("Class updated successfully.");
    } else {
      setClasses(previous => [classData, ...previous]);
      setNotice("New class created successfully.");
    }

    resetForm();

    setTimeout(() => {
      document.getElementById("upcoming-classes")?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }, 100);
  }

  function handleEditClass(classItem) {
    if (getClassStatus(classItem) === "Cancelled") {
      setNotice("Cancelled classes cannot be edited.");
      return;
    }

    const knownName = Object.keys(classOptions).find(
      name => name === classItem.name
    );

    setEditingId(classItem.id);

    setForm({
      ...emptyForm,
      name: knownName || "Other",
      customName: knownName ? "" : classItem.name || "",
      description: knownName ? classItem.description || "" : "",
      customDescription: knownName ? "" : classItem.description || "",
      trainerId: String(classItem.trainerId || ""),
      date: classItem.date || "",
      startTime: classItem.startTime || "",
      endTime: classItem.endTime || "",
      maxMembers: String(classItem.maxMembers || 20),
      selectedMemberIds: getBookedMembers(classItem).map(
        member => String(member.id)
      ),
    });

    setFormMemberToAdd("");
    setNotice("");

    document.getElementById("class-create-form")?.scrollIntoView({
      behavior: "smooth",
      block: "center",
    });
  }

  function handleCancelClass(id) {
    if (!window.confirm("Are you sure you want to cancel this class?")) return;

    setClasses(previous =>
      previous.map(item =>
        String(item.id) === String(id)
          ? { ...item, status: "Cancelled" }
          : item
      )
    );

    setSelectedClass(null);
    setNotice("Class cancelled successfully.");
  }

  function handleDeleteClass(id) {
    if (!window.confirm("Are you sure you want to permanently delete this class?")) {
      return;
    }

    setClasses(previous =>
      previous.filter(item => String(item.id) !== String(id))
    );

    setSelectedClass(null);
    setNotice("Class deleted successfully.");
  }

  function openClassDetails(classItem) {
    setSelectedClass(classItem);
    setMemberToAdd("");
    setNotice("");
  }

  function handleAddMember() {
    if (!memberToAdd || !selectedClass) return;

    const current = classes.find(
      item => String(item.id) === String(selectedClass.id)
    );

    if (!current) return;

    if (["Cancelled", "Completed"].includes(getClassStatus(current))) {
      setNotice("Members cannot be added to this class.");
      return;
    }

    const booked = getBookedMembers(current);

    if (booked.length >= Number(current.maxMembers)) {
      setNotice("This class is already full.");
      return;
    }

    const member = members.find(
      item => getMemberId(item) === String(memberToAdd)
    );

    if (!member) return;

    if (booked.some(person => String(person.id) === getMemberId(member))) {
      setMemberToAdd("");
      return;
    }

    const updated = {
      ...current,
      bookedMembers: [...booked, makeBookedMember(member)],
    };

    setClasses(previous =>
      previous.map(item =>
        String(item.id) === String(updated.id) ? updated : item
      )
    );

    // RECORD THE SUCCESSFUL CLASS BOOKING IN RECENT ACTIVITY.
    logActivity({
      type: "class",
      action: `Class booked: ${current.name} — ${getMemberName(member)}`,
    });

    setMemberToAdd("");
    setNotice("Member added to the class.");
  }

  function handleRemoveMember(memberId) {
    if (!selectedClass) return;

    const current = classes.find(
      item => String(item.id) === String(selectedClass.id)
    );

    if (!current) return;

    const updated = {
      ...current,
      bookedMembers: getBookedMembers(current).filter(
        member => String(member.id) !== String(memberId)
      ),
    };

    setClasses(previous =>
      previous.map(item =>
        String(item.id) === String(updated.id) ? updated : item
      )
    );

    setNotice("Member removed from the class.");
  }

  function renderStatus(classItem) {
    const status = getClassStatus(classItem);

    return (
      <span className={`class-status status-${status.toLowerCase()}`}>
        {status}
      </span>
    );
  }

  return (
    <div className="class-page">
      <div className="class-page-header">
        <div>
          <h1>Classes Management</h1>
          <p>Manage gym classes, trainers, schedules and members.</p>
        </div>

        <button
          type="button"
          className="class-add-button"
          onClick={openNewClass}
        >
          <Plus size={19} />
          Add New Class
        </button>
      </div>

      {notice && (
        <div className="class-notice">
          {notice}
          <button type="button" onClick={() => setNotice("")}>
            <X size={16} />
          </button>
        </div>
      )}

      <div className="class-stats-grid">
        <div className="class-stat-card">
          <div className="class-stat-icon"><CalendarDays /></div>
          <div><h3>{classes.length}</h3><p>Total Classes</p></div>
        </div>

        <div className="class-stat-card">
          <div className="class-stat-icon"><Users /></div>
          <div><h3>{totalBookings}</h3><p>Total Bookings</p></div>
        </div>

        <div className="class-stat-card">
          <div className="class-stat-icon"><UserPlus /></div>
          <div><h3>{totalAvailableSlots}</h3><p>Available Slots</p></div>
        </div>

        <div className="class-stat-card">
          <div className="class-stat-icon"><CheckCircle /></div>
          <div><h3>{activeClassCount}</h3><p>Active Classes</p></div>
        </div>
      </div>

      <div className="class-main-grid">
        <section
          className="class-panel class-create-panel"
          id="class-create-form"
        >
          <div className="class-panel-heading">
            <div>
              <h2>{editingId ? "Edit Class" : "Create New Class"}</h2>
              <p>Enter the class details below.</p>
            </div>
          </div>

          <form onSubmit={handleSaveClass} className="class-form">
            <label>
              Class Name *
              <select
                value={form.name}
                onChange={event => handleClassNameChange(event.target.value)}
                required
              >
                <option value="">Choose a class</option>
                {Object.keys(classOptions).map(name => (
                  <option key={name} value={name}>
                    {name === "Other" ? "Other / Custom Class" : name}
                  </option>
                ))}
              </select>
            </label>

            {form.name === "Other" && (
              <label>
                Enter Class Name *
                <input
                  value={form.customName}
                  onChange={event => updateForm("customName", event.target.value)}
                  placeholder="Enter your class name"
                  required
                />
              </label>
            )}

            <label>
              Description *
              {form.name === "Other" ? (
                <textarea
                  value={form.customDescription}
                  onChange={event => updateForm("customDescription", event.target.value)}
                  placeholder="Describe this class..."
                  rows="3"
                  required
                />
              ) : (
                <select
                  value={form.description}
                  onChange={event => updateForm("description", event.target.value)}
                  required
                >
                  <option value="">Choose a description</option>
                  {(classOptions[form.name] || []).map(description => (
                    <option key={description} value={description}>
                      {description}
                    </option>
                  ))}
                </select>
              )}
            </label>

            <label>
              Select Trainer *
              <select
                value={form.trainerId}
                onChange={event => updateForm("trainerId", event.target.value)}
                required
              >
                <option value="">Choose an active trainer</option>
                {activeTrainers.map(trainer => (
                  <option key={getTrainerId(trainer)} value={getTrainerId(trainer)}>
                    {getTrainerName(trainer)}
                  </option>
                ))}
              </select>

              {activeTrainers.length === 0 && (
                <small className="class-field-hint">
                  Add or activate a trainer on the Trainers page first.
                </small>
              )}
            </label>

            <label>
              Class Date *
              <input
                type="date"
                value={form.date}
                min={getTodayString()}
                onChange={event => updateForm("date", event.target.value)}
                required
              />
            </label>

            <div className="class-time-row">
              <label>
                Start Time *
                <input
                  type="time"
                  value={form.startTime}
                  onChange={event => updateForm("startTime", event.target.value)}
                  required
                />
              </label>

              <label>
                End Time *
                <input
                  type="time"
                  value={form.endTime}
                  onChange={event => updateForm("endTime", event.target.value)}
                  required
                />
              </label>
            </div>

            <label>
              Maximum Members *
              <input
                type="number"
                min="1"
                value={form.maxMembers}
                onChange={event => updateForm("maxMembers", event.target.value)}
                required
              />
            </label>

            <div className="class-member-picker">
              <label>Select Members</label>
              <p>Choose members who are joining this class.</p>

              {members.length === 0 ? (
                <p className="class-empty-members">
                  No members available. Add members from the Members page first.
                </p>
              ) : (
                <>
                  <div className="class-add-member-row">
                    <select
                      value={formMemberToAdd}
                      onChange={event => setFormMemberToAdd(event.target.value)}
                    >
                      <option value="">Choose a member</option>
                      {members
                        .filter(member =>
                          !form.selectedMemberIds.includes(getMemberId(member))
                        )
                        .map(member => (
                          <option key={getMemberId(member)} value={getMemberId(member)}>
                            {getMemberName(member)}
                          </option>
                        ))}
                    </select>

                    <button
                      type="button"
                      onClick={addMemberToForm}
                      disabled={!formMemberToAdd}
                    >
                      <UserPlus size={16} /> Add
                    </button>
                  </div>

                  <div className="class-selected-members">
                    {form.selectedMemberIds.map(id => {
                      const member = members.find(
                        item => getMemberId(item) === String(id)
                      );

                      if (!member) return null;

                      return (
                        <div className="class-member-tag" key={id}>
                          <span>{getMemberName(member)}</span>
                          <button
                            type="button"
                            title="Remove selected member"
                            onClick={() => removeMemberFromForm(id)}
                          >
                            <X size={14} />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </>
              )}

              <small className="class-field-hint">
                {form.selectedMemberIds.length} / {form.maxMembers || 0} members selected
              </small>
            </div>

            <div className="class-form-actions">
              <button type="submit" className="class-save-button">
                <Plus size={17} />
                {editingId ? "Update Class" : "Save Class"}
              </button>

              {editingId && (
                <button
                  type="button"
                  className="class-cancel-button"
                  onClick={resetForm}
                >
                  Cancel Editing
                </button>
              )}
            </div>
          </form>
        </section>

        <section
          className="class-panel class-upcoming-panel"
          id="upcoming-classes"
        >
          <div className="class-panel-heading">
            <div>
              <h2>Upcoming Classes</h2>
              <p>Your next scheduled gym classes.</p>
            </div>
            <CalendarCheck size={21} />
          </div>

          <div className="class-upcoming-list">
            {sortedUpcoming.length === 0 ? (
              <div className="class-empty-state">
                <CalendarDays size={30} />
                <p>No upcoming classes yet.</p>
                <span>Create a class to see it here.</span>
              </div>
            ) : (
              sortedUpcoming.map(item => (
                <div className="class-upcoming-item" key={item.id}>
                  <div className="class-upcoming-date">
                    <span>
                      {new Date(`${item.date}T00:00:00`).toLocaleDateString(
                        "en-US",
                        { month: "short" }
                      )}
                    </span>
                    <strong>
                      {new Date(`${item.date}T00:00:00`).getDate()}
                    </strong>
                  </div>

                  <div className="class-upcoming-info">
                    <h3>{item.name}</h3>
                    <p><UserRound size={14} />{item.trainerName || "Trainer not assigned"}</p>
                    <p><Clock size={14} />{formatTime(item.startTime)} – {formatTime(item.endTime)}</p>
                    <p><Users size={14} />{getBookedCount(item)} / {item.maxMembers} members</p>
                    {renderStatus(item)}
                  </div>

                  <button
                    type="button"
                    className="class-view-button"
                    onClick={() => openClassDetails(item)}
                  >
                    View
                  </button>
                </div>
              ))
            )}
          </div>
        </section>
      </div>

      <section className="class-panel class-table-panel">
        <div className="class-panel-heading class-table-heading">
          <div>
            <h2>All Classes</h2>
            <p>View and manage all your gym classes.</p>
          </div>

          <div className="class-table-tools">
            <div className="class-search">
              <Search size={17} />
              <input
                type="text"
                placeholder="Search classes..."
                value={searchTerm}
                onChange={event => setSearchTerm(event.target.value)}
              />
            </div>

            <select
              value={statusFilter}
              onChange={event => setStatusFilter(event.target.value)}
            >
              <option value="All">All Status</option>
              {["Upcoming", "Active", "Completed", "Full", "Cancelled"].map(status => (
                <option key={status} value={status}>{status}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="class-status-summary">
          {["Upcoming", "Active", "Completed", "Full", "Cancelled"].map(status => (
            <button
              type="button"
              key={status}
              className={`class-status-filter ${statusFilter === status ? "selected" : ""}`}
              onClick={() => setStatusFilter(statusFilter === status ? "All" : status)}
            >
              {status}
              <strong>{statusCounts[status]}</strong>
            </button>
          ))}
        </div>

        <div className="class-table-wrapper">
          <table className="class-table">
            <thead>
              <tr>
                <th>Class Name</th>
                <th>Trainer</th>
                <th>Date</th>
                <th>Time</th>
                <th>Members</th>
                <th>Capacity</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {filteredClasses.length === 0 ? (
                <tr>
                  <td colSpan="8" className="class-no-results">
                    No classes found. Create your first class above.
                  </td>
                </tr>
              ) : (
                filteredClasses.map(item => (
                  <tr key={item.id}>
                    <td><strong>{item.name}</strong></td>
                    <td>{item.trainerName || "—"}</td>
                    <td>{formatDate(item.date)}</td>
                    <td>{formatTime(item.startTime)} – {formatTime(item.endTime)}</td>
                    <td>{getBookedCount(item)}</td>
                    <td>{item.maxMembers}</td>
                    <td>{renderStatus(item)}</td>
                    <td>
                      <div className="class-action-buttons">
                        <button type="button" title="View class" onClick={() => openClassDetails(item)}>
                          <Eye size={16} />
                        </button>
                        <button type="button" title="Edit class" onClick={() => handleEditClass(item)}>
                          <Pencil size={16} />
                        </button>
                        {getClassStatus(item) !== "Cancelled" && (
                          <button type="button" title="Cancel class" onClick={() => handleCancelClass(item.id)}>
                            <Ban size={16} />
                          </button>
                        )}
                        <button type="button" title="Delete class" onClick={() => handleDeleteClass(item.id)}>
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      {selectedClass && (
        <div
          className="class-modal-overlay"
          onClick={event => {
            if (event.target === event.currentTarget) setSelectedClass(null);
          }}
        >
          <div className="class-modal">
            <div className="class-modal-header">
              <div>
                <h2>{selectedClass.name}</h2>
                <p>Class details and enrolled members</p>
              </div>
              <button type="button" onClick={() => setSelectedClass(null)}>
                <X size={20} />
              </button>
            </div>

            <div className="class-modal-details">
              <p><strong>Trainer:</strong> {selectedClass.trainerName || "—"}</p>
              <p><strong>Date:</strong> {formatDate(selectedClass.date)}</p>
              <p><strong>Time:</strong> {formatTime(selectedClass.startTime)} – {formatTime(selectedClass.endTime)}</p>
              <p><strong>Capacity:</strong> {getBookedCount(selectedClass)} / {selectedClass.maxMembers}</p>
              <p><strong>Status:</strong> {getClassStatus(selectedClass)}</p>
              <p><strong>Description:</strong> {selectedClass.description || "No description provided."}</p>
            </div>

            <div className="class-modal-members">
              <h3>Enrolled Members</h3>

              {getBookedMembers(selectedClass).length === 0 ? (
                <p className="class-empty-members">
                  No members have been added to this class yet.
                </p>
              ) : (
                getBookedMembers(selectedClass).map(member => (
                  <div className="class-enrolled-member" key={member.id}>
                    <div>
                      <UserRound size={17} />
                      <span>{member.name}</span>
                    </div>
                    {!["Cancelled", "Completed"].includes(getClassStatus(selectedClass)) && (
                      <button
                        type="button"
                        title="Remove member"
                        onClick={() => handleRemoveMember(member.id)}
                      >
                        <UserMinus size={16} />
                      </button>
                    )}
                  </div>
                ))
              )}

              {!["Cancelled", "Completed", "Full"].includes(getClassStatus(selectedClass)) && (
                <div className="class-add-member-row">
                  <select
                    value={memberToAdd}
                    onChange={event => setMemberToAdd(event.target.value)}
                  >
                    <option value="">Choose a member</option>
                    {members
                      .filter(member =>
                        !getBookedMembers(selectedClass).some(
                          booked => String(booked.id) === getMemberId(member)
                        )
                      )
                      .map(member => (
                        <option key={getMemberId(member)} value={getMemberId(member)}>
                          {getMemberName(member)}
                        </option>
                      ))}
                  </select>

                  <button
                    type="button"
                    onClick={handleAddMember}
                    disabled={!memberToAdd}
                  >
                    <UserPlus size={16} /> Add
                  </button>
                </div>
              )}
            </div>

            <div className="class-modal-footer">
              {getClassStatus(selectedClass) !== "Cancelled" && (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      const item = selectedClass;
                      setSelectedClass(null);
                      handleEditClass(item);
                    }}
                  >
                    <Pencil size={15} /> Edit Class
                  </button>

                  <button
                    type="button"
                    onClick={() => handleCancelClass(selectedClass.id)}
                  >
                    <Ban size={15} /> Cancel Class
                  </button>
                </>
              )}

              <button type="button" onClick={() => setSelectedClass(null)}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
