import React, { useEffect, useMemo, useState } from "react";
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  Wrench,
  CheckCircle,
  AlertTriangle,
  Dumbbell,
  CalendarDays,
  Image as ImageIcon
} from "lucide-react";

const STORAGE_KEY = "moviqEquipment";

const equipmentTypes = [
  {
    name: "Treadmill",
    category: "Cardio",
    image: "https://images.unsplash.com/photo-1723117418780-1b74b25af9bc?w=500&q=85"
  },
  {
    name: "Exercise Bike",
    category: "Cardio",
    image: "https://images.unsplash.com/photo-1730732862462-da1c2134fa8d?w=500&q=85"
  },
  {
    name: "Elliptical Machine",
    category: "Cardio",
    image: "https://images.unsplash.com/photo-1571388072750-31a921b3d900?w=500&q=85"
  },
  {
    name: "Leg Press Machine",
    category: "Strength",
    image: "https://images.unsplash.com/photo-1744551612249-655d096b9f95?w=500&q=85"
  },
  {
    name: "Chest Press Machine",
    category: "Strength",
    image: "https://images.unsplash.com/photo-1780343063335-2d80e44f6dd3?w=500&q=85"
  },
  {
    name: "Lat Pulldown Machine",
    category: "Strength",
    image: "https://images.unsplash.com/photo-1745329532611-03818982ed31?w=500&q=85"
  },
  {
    name: "Dumbbells",
    category: "Strength",
    image: "https://images.unsplash.com/photo-1775993699105-4d18bcac7e54?w=500&q=85"
  },
  {
    name: "Barbell Set",
    category: "Strength",
    image: "https://images.unsplash.com/photo-1620188526357-ff08e03da266?w=500&q=85"
  },
  {
    name: "Smith Machine",
    category: "Strength",
    image: "https://images.unsplash.com/photo-1679384322287-1d89429cf674?w=500&q=85"
  },
  {
    name: "Rowing Machine",
    category: "Cardio",
    image: "https://images.unsplash.com/photo-1780398585038-d77d3817c3c6?w=500&q=85"
  }
];

const sampleData = [
  ["Treadmill", "Good", "", "2026-10-10"],
  ["Exercise Bike", "Good", "", "2026-10-08"],
  ["Elliptical Machine", "Good", "", "2026-10-05"],
  ["Leg Press Machine", "Needs Maintenance", "Unusual noise during operation", "2026-10-02"],
  ["Chest Press Machine", "Good", "", "2026-10-01"],
  ["Lat Pulldown Machine", "Good", "", "2026-09-28"],
  ["Dumbbells", "Good", "", "2026-09-25"],
  ["Barbell Set", "Needs Maintenance", "Requires inspection", "2026-09-20"],
  ["Smith Machine", "Under Repair", "Currently being repaired", "2026-09-18"],
  ["Rowing Machine", "Good", "", "2026-09-15"]
];

const sampleEquipment = sampleData.map(
  ([name, condition, issue, lastMaintenance], index) => {
    const type = equipmentTypes.find(item => item.name === name);

    return {
      id: index + 1,
      name,
      category: type.category,
      image: type.image,
      condition,
      issue,
      lastMaintenance,
      nextMaintenance: ""
    };
  }
);

const emptyForm = {
  name: "",
  category: "Cardio",
  image: equipmentTypes[0].image,
  condition: "Good",
  issue: "",
  lastMaintenance: "",
  nextMaintenance: ""
};

function loadEquipment() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);

    if (saved) {
      const parsed = JSON.parse(saved);

      if (Array.isArray(parsed)) {
        return parsed.map(item => {
          const matchingType = equipmentTypes.find(
            type => type.name === item.name
          );

          return {
            ...item,
            category: item.category || matchingType?.category || "Other",
            image: item.image || matchingType?.image || ""
          };
        });
      }
    }
  } catch (error) {
    console.error("Equipment loading error:", error);
  }

  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(sampleEquipment)
  );

  return sampleEquipment;
}

function getStatusColor(status) {
  if (status === "Good") return "#A9EF26";
  if (status === "Needs Maintenance") return "#FFB547";
  return "#FF6868";
}

function formatDate(date) {
  if (!date) return "Not recorded";

  const parsed = new Date(date + "T00:00:00");

  if (Number.isNaN(parsed.getTime())) return date;

  return parsed.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric"
  });
}

export default function Equipment() {
  const [equipment, setEquipment] = useState(loadEquipment);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState(emptyForm);

  // SAVE EQUIPMENT AND SHARE UPDATES WITH THE DASHBOARD
  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(equipment)
      );

      window.dispatchEvent(
        new CustomEvent("moviqEquipmentUpdated", {
          detail: equipment
        })
      );
    } catch (error) {
      console.error("Equipment saving error:", error);
    }
  }, [equipment]);

  // SUMMARY COUNTS
  const goodCount = equipment.filter(
    item => item.condition === "Good"
  ).length;

  const maintenanceCount = equipment.filter(
    item => item.condition === "Needs Maintenance"
  ).length;

  const repairCount = equipment.filter(
    item => item.condition === "Under Repair"
  ).length;

  // SEARCH AND FILTER
  const filteredEquipment = useMemo(() => {
    return equipment.filter(item => {
      const matchesSearch =
        item.name.toLowerCase().includes(search.toLowerCase());

      const matchesFilter =
        filter === "All" || item.condition === filter;

      return matchesSearch && matchesFilter;
    });
  }, [equipment, search, filter]);

  // OPEN ADD FORM
  const openAddForm = () => {
    setEditingId(null);
    setForm({ ...emptyForm });
    setShowForm(true);
  };

  // OPEN EDIT FORM
  const openEditForm = item => {
    setEditingId(item.id);
    setForm({ ...item });
    setShowForm(true);
  };

  // CHANGE PRESET EQUIPMENT TYPE
  const handleTypeChange = name => {
    const type = equipmentTypes.find(
      item => item.name === name
    );

    if (!type) {
      setForm(previous => ({
        ...previous,
        name,
        image: "",
        category: "Other"
      }));
      return;
    }

    setForm(previous => ({
      ...previous,
      name: type.name,
      category: type.category,
      image: type.image
    }));
  };

  // CHANGE FORM FIELDS
  const handleFormChange = (field, value) => {
    setForm(previous => ({
      ...previous,
      [field]: value
    }));
  };

  // SAVE NEW OR EDITED EQUIPMENT
  const handleSave = event => {
    event.preventDefault();

    const equipmentName = form.name.trim();

    if (!equipmentName) {
      alert("Please enter the equipment name.");
      return;
    }

    const duplicate = equipment.some(
      item =>
        item.name.toLowerCase() === equipmentName.toLowerCase() &&
        item.id !== editingId
    );

    if (duplicate) {
      alert("Equipment with this name already exists.");
      return;
    }

    const matchingType = equipmentTypes.find(
      type => type.name === equipmentName
    );

    const equipmentToSave = {
      ...form,
      id: editingId !== null ? editingId : Date.now(),
      name: equipmentName,
      category: matchingType?.category || form.category || "Other",
      image: matchingType?.image || form.image || "",
      issue:
        form.condition === "Good"
          ? ""
          : form.issue.trim()
    };

    if (editingId !== null) {
      setEquipment(previous =>
        previous.map(item =>
          item.id === editingId ? equipmentToSave : item
        )
      );
    } else {
      setEquipment(previous => [
        ...previous,
        equipmentToSave
      ]);
    }

    setShowForm(false);
    setEditingId(null);
    setForm({ ...emptyForm });
  };

  // DELETE EQUIPMENT
  const handleDelete = id => {
    if (
      !window.confirm(
        "Are you sure you want to delete this equipment?"
      )
    ) {
      return;
    }

    setEquipment(previous =>
      previous.filter(item => item.id !== id)
    );

    if (selected?.id === id) {
      setSelected(null);
    }
  };

  const inputStyle = {
    width: "100%",
    padding: "12px",
    background: "#171717",
    border: "1px solid #343434",
    borderRadius: "8px",
    color: "#fff",
    outline: "none",
    boxSizing: "border-box",
    fontSize: "14px"
  };

  return (
    <div className="equipment-page">

      <style>{`
        .equipment-page {
          width: 100%;
          color: #fff;
          font-family: inherit;
        }

        .equipment-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 15px;
          flex-wrap: wrap;
          margin-bottom: 25px;
        }

        .equipment-heading {
          display: flex;
          align-items: center;
          gap: 14px;
        }

        .equipment-heading-icon {
          color: #A9EF26;
          width: 42px;
          height: 42px;
        }

        .equipment-header h2 {
          margin: 0 0 7px;
          font-size: 25px;
          color: #fff;
        }

        .equipment-title-white {
          color: #FFFFFF;
        }

        .equipment-title-green {
          color: #A9EF26;
        }

        .equipment-muted {
          color: #999;
          font-size: 13px;
        }

        .equipment-add {
          background: #A9EF26;
          color: #111;
          border: 0;
          border-radius: 8px;
          padding: 12px 18px;
          font-weight: 700;
          display: flex;
          gap: 8px;
          align-items: center;
          cursor: pointer;
          transition: .2s;
        }

        .equipment-add:hover {
          background: #baff43;
          transform: translateY(-1px);
        }

        .equipment-stats {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 15px;
          margin-bottom: 25px;
        }

        .equipment-stat {
          background: #171717;
          border: 1px solid #292929;
          border-radius: 12px;
          padding: 18px;
        }

        .equipment-stat-top {
          display: flex;
          justify-content: space-between;
          color: #aaa;
          font-size: 13px;
          align-items: center;
          gap: 8px;
        }

        .equipment-stat strong {
          display: block;
          font-size: 27px;
          margin-top: 12px;
          color: #fff;
        }

        .equipment-toolbar {
          display: flex;
          gap: 12px;
          flex-wrap: wrap;
          align-items: center;
          margin-bottom: 22px;
        }

        .equipment-search {
          flex: 1;
          min-width: 190px;
          position: relative;
        }

        .equipment-search input {
          width: 100%;
          box-sizing: border-box;
          background: #171717;
          border: 1px solid #303030;
          border-radius: 8px;
          padding: 12px 12px 12px 40px;
          color: white;
          outline: none;
        }

        .equipment-search input:focus {
          border-color: #A9EF26;
        }

        .equipment-tabs {
          display: flex;
          gap: 9px;
          flex-wrap: wrap;
        }

        .equipment-tab {
          background: #202020;
          color: #eee;
          border: 1px solid #333;
          border-radius: 25px;
          padding: 10px 17px;
          cursor: pointer;
          font-size: 13px;
          font-weight: 600;
        }

        .equipment-tab.active {
          background: #A9EF26;
          color: #111;
          border-color: #A9EF26;
        }

        .equipment-grid {
          display: grid;
          grid-template-columns: repeat(5, minmax(0, 1fr));
          gap: 15px;
        }

        .equipment-card {
          background: #171717;
          border: 1px solid #292929;
          border-radius: 12px;
          overflow: hidden;
          min-width: 0;
          transition: .2s;
        }

        .equipment-card:hover {
          border-color: #A9EF26;
          transform: translateY(-3px);
        }

        .equipment-card-image {
          height: 145px;
          background: #202020;
          padding: 10px;
          box-sizing: border-box;
        }

        .equipment-card-image img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          border-radius: 6px;
        }

        .equipment-card-body {
          padding: 13px;
          text-align: center;
        }

        .equipment-card-body h3 {
          font-size: 15px;
          margin: 3px 0 10px;
          color: #fff;
          min-height: 36px;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .equipment-status {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 5px;
          padding: 6px 10px;
          border-radius: 20px;
          font-size: 11px;
          font-weight: 700;
          white-space: nowrap;
        }

        .equipment-date {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
          margin-top: 13px;
          color: #aaa;
          font-size: 11px;
        }

        .equipment-card-actions {
          display: flex;
          gap: 6px;
          margin-top: 14px;
        }

        .equipment-card-actions button {
          flex: 1;
          padding: 9px 5px;
          border: 1px solid #333;
          background: #222;
          color: #A9EF26;
          border-radius: 7px;
          cursor: pointer;
          font-size: 11px;
          font-weight: 700;
          display: flex;
          justify-content: center;
          align-items: center;
          gap: 5px;
        }

        .equipment-card-actions button:hover {
          background: #A9EF26;
          color: #111;
        }

        .equipment-empty {
          padding: 55px 20px;
          text-align: center;
          background: #171717;
          border: 1px dashed #444;
          border-radius: 12px;
          color: #aaa;
          grid-column: 1 / -1;
        }

        .equipment-empty h3 {
          color: #fff;
        }

        .equipment-modal-bg {
          position: fixed;
          inset: 0;
          z-index: 1000;
          background: #000b;
          display: flex;
          justify-content: center;
          align-items: center;
          padding: 15px;
        }

        .equipment-modal {
          background: #141414;
          color: #fff;
          border: 1px solid #333;
          border-radius: 14px;
          padding: 24px;
          width: 100%;
          max-width: 560px;
          max-height: 90vh;
          overflow-y: auto;
        }

        .equipment-modal h2,
        .equipment-modal h3 {
          color: #fff;
        }

        .equipment-form-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 15px;
        }

        .equipment-field {
          display: flex;
          flex-direction: column;
          gap: 7px;
          margin-bottom: 15px;
          color: #bbb;
          font-size: 13px;
        }

        .equipment-field.full {
          grid-column: 1 / -1;
        }

        .equipment-modal-actions {
          display: flex;
          justify-content: flex-end;
          gap: 10px;
          margin-top: 15px;
        }

        .equipment-modal-actions button {
          padding: 11px 16px;
          border-radius: 8px;
          cursor: pointer;
          border: 1px solid #444;
          background: #252525;
          color: #fff;
        }

        .equipment-modal-actions .save {
          background: #A9EF26;
          color: #111;
          border: none;
          font-weight: 700;
        }

        @media(max-width: 1250px) {
          .equipment-grid {
            grid-template-columns: repeat(4, minmax(0, 1fr));
          }
        }

        @media(max-width: 1000px) {
          .equipment-grid {
            grid-template-columns: repeat(3, minmax(0, 1fr));
          }

          .equipment-stats {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
        }

        @media(max-width: 700px) {
          .equipment-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
        }

        @media(max-width: 500px) {
          .equipment-grid {
            grid-template-columns: 1fr;
          }

          .equipment-stats {
            grid-template-columns: 1fr 1fr;
          }

          .equipment-form-grid {
            grid-template-columns: 1fr;
          }

          .equipment-field.full {
            grid-column: auto;
          }
        }
      `}</style>

      {/* PAGE HEADING */}
      <div className="equipment-header">
        <div className="equipment-heading">
          <Dumbbell className="equipment-heading-icon" />

          <div>
            <h2>
              <span className="equipment-title-white">
                Equipment
              </span>{" "}
              <span className="equipment-title-green">
                Management
              </span>
            </h2>

            <div className="equipment-muted">
              Manage gym equipment and maintenance records
            </div>
          </div>
        </div>

        <button
          type="button"
          className="equipment-add"
          onClick={openAddForm}
        >
          <Plus size={18} />
          Add Equipment
        </button>
      </div>

      {/* SUMMARY CARDS */}
      <div className="equipment-stats">
        <div className="equipment-stat">
          <div className="equipment-stat-top">
            Total Equipment
            <Dumbbell color="#A9EF26" />
          </div>
          <strong>{equipment.length}</strong>
        </div>

        <div className="equipment-stat">
          <div className="equipment-stat-top">
            Good Condition
            <CheckCircle color="#A9EF26" />
          </div>
          <strong>{goodCount}</strong>
        </div>

        <div className="equipment-stat">
          <div className="equipment-stat-top">
            Needs Maintenance
            <Wrench color="#FFB547" />
          </div>
          <strong>{maintenanceCount}</strong>
        </div>

        <div className="equipment-stat">
          <div className="equipment-stat-top">
            Under Repair
            <AlertTriangle color="#FF6868" />
          </div>
          <strong>{repairCount}</strong>
        </div>
      </div>

      {/* SEARCH AND FILTERS */}
      <div className="equipment-toolbar">
        <div className="equipment-search">
          <Search
            size={17}
            color="#888"
            style={{
              position: "absolute",
              left: 13,
              top: 13
            }}
          />

          <input
            placeholder="Search equipment..."
            value={search}
            onChange={event => setSearch(event.target.value)}
          />
        </div>

        <div className="equipment-tabs">
          {["All", "Good", "Needs Maintenance", "Under Repair"].map(status => (
            <button
              type="button"
              key={status}
              className={`equipment-tab ${
                filter === status ? "active" : ""
              }`}
              onClick={() => setFilter(status)}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      {/* EQUIPMENT CARDS */}
      <div className="equipment-grid">
        {filteredEquipment.length === 0 ? (
          <div className="equipment-empty">
            <ImageIcon size={35} />
            <h3>No equipment found</h3>
            <p>Try another search or status filter.</p>
          </div>
        ) : (
          filteredEquipment.map(item => (
            <div className="equipment-card" key={item.id}>
              <div className="equipment-card-image">
                {item.image ? (
                  <img
                    src={item.image}
                    alt={item.name}
                    onError={event => {
                      event.currentTarget.style.display = "none";
                    }}
                  />
                ) : (
                  <div
                    style={{
                      height: "100%",
                      display: "grid",
                      placeItems: "center",
                      color: "#A9EF26"
                    }}
                  >
                    <Dumbbell size={42} />
                  </div>
                )}
              </div>

              <div className="equipment-card-body">
                <h3>{item.name}</h3>

                <span
                  className="equipment-status"
                  style={{
                    color: getStatusColor(item.condition),
                    background:
                      item.condition === "Good"
                        ? "#23351a"
                        : item.condition === "Needs Maintenance"
                        ? "#392b18"
                        : "#3a2020"
                  }}
                >
                  {item.condition === "Good" ? (
                    <CheckCircle size={12} />
                  ) : item.condition === "Needs Maintenance" ? (
                    <Wrench size={12} />
                  ) : (
                    <AlertTriangle size={12} />
                  )}

                  {item.condition}
                </span>

                <div className="equipment-date">
                  <CalendarDays size={14} />
                  Last: {formatDate(item.lastMaintenance)}
                </div>

                <div className="equipment-card-actions">
                  <button
                    type="button"
                    onClick={() => setSelected(item)}
                  >
                    View Details →
                  </button>

                  <button
                    type="button"
                    onClick={() => openEditForm(item)}
                    aria-label="Edit equipment"
                  >
                    <Pencil size={14} />
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDelete(item.id)}
                    aria-label="Delete equipment"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* ADD / EDIT EQUIPMENT FORM */}
      {showForm && (
        <div
          className="equipment-modal-bg"
          onMouseDown={event => {
            if (event.target === event.currentTarget) {
              setShowForm(false);
            }
          }}
        >
          <div className="equipment-modal">
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center"
              }}
            >
              <h2>
                {editingId !== null
                  ? "Edit Equipment"
                  : "Add Equipment"}
              </h2>

              <button
                type="button"
                onClick={() => setShowForm(false)}
                style={{
                  background: "none",
                  border: "none",
                  color: "white",
                  cursor: "pointer"
                }}
              >
                <X />
              </button>
            </div>

            <form onSubmit={handleSave}>
              <div className="equipment-form-grid">

                <label className="equipment-field full">
                  Equipment Name

                  <select
                    style={inputStyle}
                    value={
                      equipmentTypes.some(type => type.name === form.name)
                        ? form.name
                        : "Other"
                    }
                    onChange={event => {
                      if (event.target.value === "Other") {
                        handleTypeChange("Other");
                      } else {
                        handleTypeChange(event.target.value);
                      }
                    }}
                  >
                    <option value="" disabled>
                      Select equipment
                    </option>

                    {equipmentTypes.map(type => (
                      <option key={type.name} value={type.name}>
                        {type.name}
                      </option>
                    ))}

                    <option value="Other">
                      Other Equipment
                    </option>
                  </select>
                </label>

                {(!equipmentTypes.some(type => type.name === form.name)) && (
                  <label className="equipment-field full">
                    Custom Equipment Name

                    <input
                      style={inputStyle}
                      placeholder="Enter equipment name..."
                      value={form.name === "Other" ? "" : form.name}
                      onChange={event =>
                        handleFormChange("name", event.target.value)
                      }
                      required
                    />
                  </label>
                )}

                <label className="equipment-field">
                  Category

                  <select
                    style={inputStyle}
                    value={form.category}
                    onChange={event =>
                      handleFormChange("category", event.target.value)
                    }
                  >
                    <option>Cardio</option>
                    <option>Strength</option>
                    <option>Other</option>
                  </select>
                </label>

                <label className="equipment-field">
                  Condition

                  <select
                    style={inputStyle}
                    value={form.condition}
                    onChange={event =>
                      handleFormChange("condition", event.target.value)
                    }
                  >
                    <option>Good</option>
                    <option>Needs Maintenance</option>
                    <option>Under Repair</option>
                  </select>
                </label>

                <label className="equipment-field full">
                  Maintenance Issue

                  <input
                    style={inputStyle}
                    placeholder="Describe any issue (optional)"
                    value={form.issue}
                    onChange={event =>
                      handleFormChange("issue", event.target.value)
                    }
                  />
                </label>

                <label className="equipment-field">
                  Last Maintenance

                  <input
                    style={inputStyle}
                    type="date"
                    value={form.lastMaintenance}
                    onChange={event =>
                      handleFormChange(
                        "lastMaintenance",
                        event.target.value
                      )
                    }
                  />
                </label>

                <label className="equipment-field">
                  Next Maintenance

                  <input
                    style={inputStyle}
                    type="date"
                    value={form.nextMaintenance}
                    onChange={event =>
                      handleFormChange(
                        "nextMaintenance",
                        event.target.value
                      )
                    }
                  />
                </label>
              </div>

              <div
                style={{
                  display: "flex",
                  gap: 12,
                  alignItems: "center",
                  margin: "5px 0 15px"
                }}
              >
                {form.image ? (
                  <img
                    src={form.image}
                    alt={form.name || "Equipment preview"}
                    style={{
                      width: 100,
                      height: 70,
                      objectFit: "cover",
                      background: "#222",
                      borderRadius: 8
                    }}
                  />
                ) : (
                  <div
                    style={{
                      width: 100,
                      height: 70,
                      display: "grid",
                      placeItems: "center",
                      background: "#222",
                      borderRadius: 8,
                      color: "#A9EF26"
                    }}
                  >
                    <Dumbbell size={30} />
                  </div>
                )}

                <span className="equipment-muted">
                  Equipment image preview
                </span>
              </div>

              <div className="equipment-modal-actions">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                >
                  Cancel
                </button>

                <button type="submit" className="save">
                  {editingId !== null
                    ? "Save Changes"
                    : "Add Equipment"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* EQUIPMENT DETAILS */}
      {selected && (
        <div
          className="equipment-modal-bg"
          onMouseDown={event => {
            if (event.target === event.currentTarget) {
              setSelected(null);
            }
          }}
        >
          <div className="equipment-modal">
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center"
              }}
            >
              <h2>Equipment Details</h2>

              <button
                type="button"
                onClick={() => setSelected(null)}
                style={{
                  background: "none",
                  border: "none",
                  color: "white",
                  cursor: "pointer"
                }}
              >
                <X />
              </button>
            </div>

            {selected.image ? (
              <img
                src={selected.image}
                alt={selected.name}
                style={{
                  width: "100%",
                  height: 190,
                  objectFit: "cover",
                  background: "#222",
                  borderRadius: 10,
                  marginBottom: 15
                }}
              />
            ) : (
              <div
                style={{
                  height: 150,
                  display: "grid",
                  placeItems: "center",
                  background: "#222",
                  borderRadius: 10,
                  color: "#A9EF26"
                }}
              >
                <Dumbbell size={50} />
              </div>
            )}

            <h3>{selected.name}</h3>
            <p className="equipment-muted">{selected.category}</p>

            <p>
              Condition:{" "}
              <strong style={{ color: getStatusColor(selected.condition) }}>
                {selected.condition}
              </strong>
            </p>

            <p>
              Issue: {selected.issue || "No issue reported"}
            </p>

            <p>
              Last maintenance: {formatDate(selected.lastMaintenance)}
            </p>

            <p>
              Next maintenance: {formatDate(selected.nextMaintenance)}
            </p>

            <div className="equipment-modal-actions">
              <button
                type="button"
                onClick={() => setSelected(null)}
              >
                Close
              </button>

              <button
                type="button"
                className="save"
                onClick={() => {
                  openEditForm(selected);
                  setSelected(null);
                }}
              >
                <Pencil size={15} />
                Edit Equipment
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}