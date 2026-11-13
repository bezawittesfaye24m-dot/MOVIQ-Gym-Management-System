
import React, { useMemo, useState } from "react";
import "./Trainer.css";

const starterTrainers = [
  { id: 1, name: "Abebe Tadesse", email: "abebe@moviq.com", phone: "0911111111", gender: "Male", specialization: "Strength", experience: 5, salary: 15000, status: "Active", photo: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=120&h=120&fit=crop", joined: "2025-04-12" },
  { id: 2, name: "Meron Bekele", email: "meron@moviq.com", phone: "0912222222", gender: "Female", specialization: "Yoga", experience: 4, salary: 14000, status: "Active", photo: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=120&h=120&fit=crop", joined: "2025-06-20" },
  { id: 3, name: "Dawit Alemu", email: "dawit@moviq.com", phone: "0913333333", gender: "Male", specialization: "Fitness", experience: 6, salary: 16000, status: "Active", photo: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=120&h=120&fit=crop", joined: "2024-11-08" },
  { id: 4, name: "Sara Mekonnen", email: "sara@moviq.com", phone: "0914444444", gender: "Female", specialization: "Pilates", experience: 3, salary: 13000, status: "Active", photo: "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=120&h=120&fit=crop", joined: "2025-08-01" },
  { id: 5, name: "Henok Getachew", email: "henok@moviq.com", phone: "0915555555", gender: "Male", specialization: "CrossFit", experience: 7, salary: 17000, status: "Inactive", photo: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=120&h=120&fit=crop", joined: "2024-07-15" },
];

const blankTrainer = {
  name: "", email: "", phone: "", gender: "", specialization: "",
  experience: "", salary: "", status: "Active", photo: "", joined: ""
};

export default function Trainer({ trainers: trainerProp, setTrainers: setTrainerProp }) {
  const [localTrainers, setLocalTrainers] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("moviqTrainers"));
      return Array.isArray(saved) && saved.length ? saved : starterTrainers;
    } catch {
      return starterTrainers;
    }
  });

  const trainers = trainerProp ?? localTrainers;
  const setTrainers = setTrainerProp ?? setLocalTrainers;

  const [search, setSearch] = useState("");
  const [specialization, setSpecialization] = useState("All Specializations");
  const [statusFilter, setStatusFilter] = useState("All Status");
  const [modalOpen, setModalOpen] = useState(false);
  const [viewTrainer, setViewTrainer] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(blankTrainer);
  const [photoPreview, setPhotoPreview] = useState("");
  const [page, setPage] = useState(1);
  const perPage = 5;

  // Workout Plans modal and saved plans
  const [plansModalOpen, setPlansModalOpen] = useState(false);
  const [workoutPlans] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("moviqWorkoutPlans"));
      return Array.isArray(saved) ? saved : [];
    } catch {
      return [];
    }
  });

  const activeCount = trainers.filter(t => t.status === "Active").length;
  const inactiveCount = trainers.length - activeCount;
  const availableCount = activeCount;

  const filteredTrainers = useMemo(() => trainers.filter(trainer => {
    const term = search.toLowerCase();
    const matchesSearch =
      trainer.name?.toLowerCase().includes(term) ||
      trainer.email?.toLowerCase().includes(term) ||
      trainer.phone?.includes(term);

    const matchesSpecialization =
      specialization === "All Specializations" ||
      trainer.specialization === specialization;

    const matchesStatus =
      statusFilter === "All Status" || trainer.status === statusFilter;

    return matchesSearch && matchesSpecialization && matchesStatus;
  }), [trainers, search, specialization, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredTrainers.length / perPage));
  const visibleTrainers = filteredTrainers.slice((page - 1) * perPage, page * perPage);

  const saveTrainers = updated => {
    setTrainers(updated);
    localStorage.setItem("moviqTrainers", JSON.stringify(updated));
  };

  const openAddModal = () => {
    setEditingId(null);
    setForm(blankTrainer);
    setPhotoPreview("");
    setModalOpen(true);
  };

  const openEditModal = trainer => {
    setEditingId(trainer.id);
    setForm({ ...blankTrainer, ...trainer });
    setPhotoPreview(trainer.photo || "");
    setViewTrainer(null);
    setModalOpen(true);
  };

  const handleChange = event => {
    const { name, value } = event.target;
    setForm(previous => ({ ...previous, [name]: value }));
  };

  const handlePhoto = event => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      alert("Please choose an image file.");
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      alert("Please choose an image smaller than 2MB.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setPhotoPreview(reader.result);
      setForm(previous => ({ ...previous, photo: reader.result }));
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = event => {
    event.preventDefault();

    if (!form.name.trim() || !form.phone.trim() || !form.specialization || !form.gender) {
      alert("Please fill in the required trainer information.");
      return;
    }

    if (editingId) {
      const updated = trainers.map(t =>
        t.id === editingId ? { ...t, ...form, experience: Number(form.experience), salary: Number(form.salary) } : t
      );
      saveTrainers(updated);
    } else {
      const newTrainer = {
        ...form,
        id: Date.now(),
        experience: Number(form.experience),
        salary: Number(form.salary),
        photo: form.photo || "",
      };
      saveTrainers([newTrainer, ...trainers]);
    }

    setModalOpen(false);
    setForm(blankTrainer);
    setPhotoPreview("");
  };

  const deleteTrainer = id => {
    const trainer = trainers.find(t => t.id === id);
    if (!window.confirm(`Delete ${trainer?.name || "this trainer"}?`)) return;
    saveTrainers(trainers.filter(t => t.id !== id));
    setViewTrainer(null);
  };

  const exportCSV = () => {
    const headers = ["Name", "Email", "Phone", "Gender", "Specialization", "Experience", "Salary", "Status", "Joining Date"];
    const rows = filteredTrainers.map(t => [
      t.name, t.email, t.phone, t.gender, t.specialization,
      t.experience, t.salary, t.status, t.joined
    ]);
    const csv = [headers, ...rows]
      .map(row => row.map(value => `"${String(value ?? "").replace(/"/g, '""')}"`).join(","))
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "moviq-trainers.csv";
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="trainer-page">
      <div className="trainer-heading">
        <div className="trainer-heading-left">
          <div className="trainer-heading-icon">🏋</div>
          <div>
            <h1>Trainers <span>Management</span></h1>
            <p>Manage your gym trainers, their profiles, workout plans and assignments.</p>
          </div>
        </div>
        <button className="trainer-primary-btn" onClick={openAddModal}>＋ Add New Trainer</button>
      </div>

      <section className="trainer-stats">
        <div className="trainer-stat-card">
          <div className="trainer-stat-icon">♙</div>
          <div><strong>{trainers.length}</strong><span>Total Trainers</span><small>↑ +1 this month</small></div>
          <div className="trainer-spark">⌁⌁⌁</div>
        </div>
        <div className="trainer-stat-card">
          <div className="trainer-stat-icon">✓</div>
          <div><strong>{activeCount}</strong><span>Active Trainers</span><small>↑ +1 this month</small></div>
          <div className="trainer-spark">⌁⌁⌁</div>
        </div>
        <div className="trainer-stat-card">
          <div className="trainer-stat-icon orange">Ⅱ</div>
          <div><strong>{inactiveCount}</strong><span>Inactive Trainers</span><small className="trainer-down">↓ -1 this month</small></div>
          <div className="trainer-spark">⌁⌁⌁</div>
        </div>
        <div className="trainer-stat-card">
          <div className="trainer-stat-icon">▦</div>
          <div><strong>{availableCount}</strong><span>Available Trainers</span><small>↑ +2 this month</small></div>
          <div className="trainer-spark">⌁⌁⌁</div>
        </div>
      </section>

      <div className="trainer-toolbar">
        <div className="trainer-search">⌕
          <input
            value={search}
            onChange={e => { setSearch(e.target.value); setPage(1); }}
            placeholder="Search trainers..."
          />
        </div>

        <select value={specialization} onChange={e => { setSpecialization(e.target.value); setPage(1); }}>
          <option>All Specializations</option>
          <option>Strength</option><option>Yoga</option><option>Fitness</option>
          <option>Pilates</option><option>CrossFit</option><option>Cardio</option>
        </select>

        <select value={statusFilter} onChange={e => { setStatusFilter(e.target.value); setPage(1); }}>
          <option>All Status</option><option>Active</option><option>Inactive</option>
        </select>

        <button className="trainer-outline-btn" onClick={exportCSV}>⇩ Export CSV</button>
        <button className="trainer-plan-btn" onClick={() => setPlansModalOpen(true)}>
          ▦ View Workout Plans
        </button>
      </div>

      <div className="trainer-table-card">
        <div className="trainer-table-wrap">
          <table className="trainer-table">
            <thead>
              <tr>
                <th>#</th><th>Trainer</th><th>Phone</th><th>Gender</th>
                <th>Specialization</th><th>Experience</th><th>Salary</th><th>Status</th><th>Action</th>
              </tr>
            </thead>
            <tbody>
              {visibleTrainers.map((trainer, index) => (
                <tr key={trainer.id}>
                  <td>{(page - 1) * perPage + index + 1}</td>
                  <td>
                    <div className="trainer-person">
                      {trainer.photo
                        ? <img src={trainer.photo} alt={trainer.name} />
                        : <div className="trainer-avatar-fallback">{trainer.name?.charAt(0)}</div>}
                      <span>{trainer.name}</span>
                    </div>
                  </td>
                  <td>{trainer.phone}</td>
                  <td>{trainer.gender}</td>
                  <td>{trainer.specialization}</td>
                  <td>{trainer.experience} years</td>
                  <td>Br. {Number(trainer.salary || 0).toLocaleString("en-US")}</td>
                  <td><span className={`trainer-status ${trainer.status?.toLowerCase()}`}>{trainer.status}</span></td>
                  <td>
                    <div className="trainer-actions">
                      <button title="View details" onClick={() => setViewTrainer(trainer)}>◉</button>
                      <button title="Edit trainer" onClick={() => openEditModal(trainer)}>✎</button>
                      <button className="delete" title="Delete trainer" onClick={() => deleteTrainer(trainer.id)}>♜</button>
                    </div>
                  </td>
                </tr>
              ))}
              {visibleTrainers.length === 0 && (
                <tr><td colSpan="9" className="trainer-empty">No trainers found.</td></tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="trainer-pagination">
          <span>Showing {filteredTrainers.length ? (page - 1) * perPage + 1 : 0}–{Math.min(page * perPage, filteredTrainers.length)} of {filteredTrainers.length} trainers</span>
          <div>
            <button disabled={page === 1} onClick={() => setPage(p => p - 1)}>‹</button>
            {Array.from({ length: totalPages }, (_, i) => (
              <button className={page === i + 1 ? "current" : ""} key={i} onClick={() => setPage(i + 1)}>{i + 1}</button>
            ))}
            <button disabled={page === totalPages} onClick={() => setPage(p => p + 1)}>›</button>
          </div>
        </div>
      </div>

      {modalOpen && (
        <div className="trainer-modal-backdrop" onClick={() => setModalOpen(false)}>
          <form className="trainer-modal" onSubmit={handleSubmit} onClick={e => e.stopPropagation()}>
            <div className="trainer-modal-header">
              <h2>{editingId ? "Edit Trainer" : "Add New Trainer"}</h2>
              <button type="button" onClick={() => setModalOpen(false)}>×</button>
            </div>

            <label className="trainer-photo-upload">
              {photoPreview ? <img src={photoPreview} alt="Trainer preview" /> : <span>＋</span>}
              <div><strong>{photoPreview ? "Change Photo" : "Upload Photo"}</strong><small>JPG or PNG · Max 2MB</small></div>
              <input type="file" accept="image/*" onChange={handlePhoto} />
            </label>

            <div className="trainer-form-grid">
              <label>Full Name<input name="name" value={form.name} onChange={handleChange} placeholder="Enter trainer name" required /></label>
              <label>Email<input type="email" name="email" value={form.email} onChange={handleChange} placeholder="Enter email address" /></label>
              <label>Phone Number<input name="phone" value={form.phone} onChange={handleChange} placeholder="Enter phone number" required /></label>
              <label>Gender<select name="gender" value={form.gender} onChange={handleChange} required><option value="">Select gender</option><option>Male</option><option>Female</option></select></label>
              <label>Specialization<select name="specialization" value={form.specialization} onChange={handleChange} required><option value="">Select specialization</option><option>Strength</option><option>Yoga</option><option>Fitness</option><option>Pilates</option><option>CrossFit</option><option>Cardio</option></select></label>
              <label>Experience (years)<input type="number" min="0" name="experience" value={form.experience} onChange={handleChange} placeholder="e.g. 3" /></label>
              <label>Monthly Salary (Br.)<input type="number" min="0" name="salary" value={form.salary} onChange={handleChange} placeholder="Enter salary" /></label>
              <label>Joining Date<input type="date" name="joined" value={form.joined} onChange={handleChange} /></label>
              <label>Status<select name="status" value={form.status} onChange={handleChange}><option>Active</option><option>Inactive</option></select></label>
            </div>

            <div className="trainer-modal-actions">
              <button className="trainer-primary-btn" type="submit">{editingId ? "Save Changes" : "＋ Add Trainer"}</button>
              <button className="trainer-cancel-btn" type="button" onClick={() => setModalOpen(false)}>Cancel</button>
            </div>
          </form>
        </div>
      )}

      {viewTrainer && (
        <div className="trainer-modal-backdrop" onClick={() => setViewTrainer(null)}>
          <div className="trainer-modal trainer-details-modal" onClick={e => e.stopPropagation()}>
            <div className="trainer-modal-header"><h2>Trainer Details</h2><button onClick={() => setViewTrainer(null)}>×</button></div>
            <div className="trainer-details-person">
              {viewTrainer.photo ? <img src={viewTrainer.photo} alt={viewTrainer.name} /> : <div className="trainer-avatar-fallback">{viewTrainer.name?.charAt(0)}</div>}
              <h3>{viewTrainer.name}</h3><span className={`trainer-status ${viewTrainer.status?.toLowerCase()}`}>{viewTrainer.status}</span>
            </div>
            <div className="trainer-detail-grid">
              <p><small>Email</small>{viewTrainer.email || "—"}</p>
              <p><small>Phone</small>{viewTrainer.phone || "—"}</p>
              <p><small>Gender</small>{viewTrainer.gender || "—"}</p>
              <p><small>Specialization</small>{viewTrainer.specialization || "—"}</p>
              <p><small>Experience</small>{viewTrainer.experience} years</p>
              <p><small>Monthly Salary</small>Br. {Number(viewTrainer.salary || 0).toLocaleString("en-US")}</p>
              <p><small>Joining Date</small>{viewTrainer.joined || "—"}</p>
            </div>
            <div className="trainer-modal-actions">
              <button className="trainer-primary-btn" onClick={() => openEditModal(viewTrainer)}>Edit Trainer</button>
              <button className="trainer-cancel-btn" onClick={() => setViewTrainer(null)}>Close</button>
            </div>
          </div>
        </div>
      )}

      {/* Workout Plans Modal */}
      {plansModalOpen && (
        <div
          className="trainer-modal-backdrop"
          onClick={() => setPlansModalOpen(false)}
        >
          <div
            className="trainer-modal trainer-plans-modal"
            onClick={e => e.stopPropagation()}
          >
            <div className="trainer-modal-header">
              <div>
                <h2>Workout Plans</h2>
                <p>View workout plans created for your gym members.</p>
              </div>
              <button onClick={() => setPlansModalOpen(false)}>×</button>
            </div>

            {workoutPlans.length > 0 ? (
              <div className="trainer-plans-list">
                {workoutPlans.map((plan, index) => (
                  <div className="trainer-plan-item" key={plan.id || index}>
                    <div>
                      <h3>{plan.name || plan.planName || "Workout Plan"}</h3>
                      <p><strong>Trainer:</strong> {plan.trainerName || "Not assigned"}</p>
                      <p><strong>Member:</strong> {plan.memberName || "Not assigned"}</p>
                      <p><strong>Goal:</strong> {plan.goal || "Not specified"}</p>
                    </div>
                    <span className="trainer-plan-badge">
                      {plan.status || "Created"}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="trainer-plans-empty">
                <div>▦</div>
                <h3>No Workout Plans Yet</h3>
                <p>
                  Workout plans will appear here after they are created
                  and saved in the Workout Plans section.
                </p>
              </div>
            )}

            <div className="trainer-modal-actions">
              <button
                className="trainer-cancel-btn"
                onClick={() => setPlansModalOpen(false)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
