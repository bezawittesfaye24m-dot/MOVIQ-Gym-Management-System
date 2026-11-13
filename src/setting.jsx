
import React, { useEffect, useState } from "react";
import {
  Settings as SettingsIcon,
  Building2,
  User,
  Bell,
  Database,
  Info,
  Save,
  Upload,
  Download,
  RotateCcw,
  CheckCircle,
  ShieldCheck,
  Image as ImageIcon,
  Lock,
} from "lucide-react";

const SETTINGS_KEY = "moviqSettings";
const EQUIPMENT_KEY = "moviqEquipment";

const defaultSettings = {
  gymName: "MOVIQ Gym & Fitness",
  email: "",
  phone: "",
  address: "",
  logo: "",
  adminName: "Admin",
  adminEmail: "",
  language: "English",
  currency: "ETB",
  timezone: "Africa/Addis_Ababa",
  notifications: {
    memberships: true,
    payments: true,
    attendance: true,
    maintenance: true,
    system: true
  }
};

const tabs = [
  { id: "security", label: "Security", icon: Lock },
  { id: "general", label: "General", icon: Building2 },
  { id: "profile", label: "Profile", icon: User },
  { id: "notifications", label: "Notifications", icon: Bell },
  { id: "backup", label: "Backup", icon: Database },
  { id: "about", label: "About", icon: Info }
];

function loadSettings() {
  try {
    const saved = localStorage.getItem(SETTINGS_KEY);

    if (saved) {
      const parsed = JSON.parse(saved);

      return {
        ...defaultSettings,
        ...parsed,
        notifications: {
          ...defaultSettings.notifications,
          ...(parsed.notifications || {})
        }
      };
    }
  } catch (error) {
    console.error("Settings loading error:", error);
  }

  return defaultSettings;
}

export default function Settings() {
  const [currentPassword, setCurrentPassword] = useState("");
const [newPassword, setNewPassword] = useState("");
const [confirmPassword, setConfirmPassword] = useState("");
const [passwordMessage, setPasswordMessage] = useState("");
  const [settings, setSettings] = useState(loadSettings);
  const [activeTab, setActiveTab] = useState("general");
  const [savedMessage, setSavedMessage] = useState("");
  const [backupMessage, setBackupMessage] = useState("");

  useEffect(() => {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  }, [settings]);

  const changeAdminPassword = (e) => {
  e.preventDefault();

  const savedPassword =
    localStorage.getItem("moviqAdminPassword") || "Moviq@123";

  if (currentPassword !== savedPassword) {
    setPasswordMessage("Your current password is incorrect.");
    return;
  }

  if (newPassword.length < 8) {
    setPasswordMessage("Your new password must be at least 8 characters.");
    return;
  }

  if (newPassword !== confirmPassword) {
    setPasswordMessage("The new passwords do not match.");
    return;
  }

  localStorage.setItem("moviqAdminPassword", newPassword);

  setCurrentPassword("");
  setNewPassword("");
  setConfirmPassword("");
  setPasswordMessage("Password updated successfully.");
};

  const updateField = (field, value) => {
    setSettings(previous => ({
      ...previous,
      [field]: value
    }));
  };

  const updateNotification = (field, value) => {
    setSettings(previous => ({
      ...previous,
      notifications: {
        ...previous.notifications,
        [field]: value
      }
    }));
  };

  const saveSettings = () => {
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
      setSavedMessage("Settings saved successfully.");

      setTimeout(() => setSavedMessage(""), 3000);
    } catch (error) {
      setSavedMessage("Unable to save settings.");
    }
  };
  const renderSecurity = () => (
  <div style={panelStyle}>
    <h3>Change Password</h3>

    <p className="settings-muted">
      Update your administrator login password.
    </p>

    <form onSubmit={changeAdminPassword}>
      <label style={labelStyle}>
        Current Password
        <input
          style={inputStyle}
          type="password"
          value={currentPassword}
          onChange={(e) => setCurrentPassword(e.target.value)}
          required
        />
      </label>

      <label style={labelStyle}>
        New Password
        <input
          style={inputStyle}
          type="password"
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
          minLength={8}
          required
        />
      </label>

      <label style={labelStyle}>
        Confirm New Password
        <input
          style={inputStyle}
          type="password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          minLength={8}
          required
        />
      </label>

      {passwordMessage && (
        <p className="settings-muted">{passwordMessage}</p>
      )}

      <button type="submit" style={buttonStyle}>
        <ShieldCheck size={16} />
        Update Password
      </button>
    </form>
  </div>
);

  const handleLogoUpload = event => {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Please select an image file.");
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      alert("Please choose an image smaller than 2 MB.");
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      updateField("logo", reader.result);
    };

    reader.readAsDataURL(file);
  };

  const exportBackup = () => {
    try {
      const backup = {
        application: "MOVIQ Gym & Fitness Management System",
        backupDate: new Date().toISOString(),
        settings,
        equipment: JSON.parse(
          localStorage.getItem(EQUIPMENT_KEY) || "[]"
        )
      };

      const blob = new Blob(
        [JSON.stringify(backup, null, 2)],
        { type: "application/json" }
      );

      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = url;
      link.download = `moviq-backup-${new Date()
        .toISOString()
        .slice(0, 10)}.json`;

      document.body.appendChild(link);
      link.click();
      link.remove();

      URL.revokeObjectURL(url);

      setBackupMessage("Backup downloaded successfully.");
    } catch (error) {
      setBackupMessage("Could not create backup.");
    }
  };

  const importBackup = event => {
    const file = event.target.files?.[0];

    if (!file) return;

    const reader = new FileReader();

    reader.onload = () => {
      try {
        const backup = JSON.parse(reader.result);

        if (
          !backup ||
          typeof backup !== "object" ||
          !backup.settings ||
          typeof backup.settings !== "object"
        ) {
          throw new Error("Invalid backup file.");
        }

        if (
          !window.confirm(
            "Restore this backup? Current saved settings and equipment may be replaced."
          )
        ) {
          event.target.value = "";
          return;
        }

        const restoredSettings = {
          ...defaultSettings,
          ...backup.settings,
          notifications: {
            ...defaultSettings.notifications,
            ...(backup.settings.notifications || {})
          }
        };

        localStorage.setItem(
          SETTINGS_KEY,
          JSON.stringify(restoredSettings)
        );

        if (Array.isArray(backup.equipment)) {
          localStorage.setItem(
            EQUIPMENT_KEY,
            JSON.stringify(backup.equipment)
          );

          window.dispatchEvent(
            new CustomEvent("moviqEquipmentUpdated", {
              detail: backup.equipment
            })
          );
        }

        setSettings(restoredSettings);
        setBackupMessage("Backup restored successfully.");
      } catch (error) {
        setBackupMessage(
          "Invalid backup file. Please select a MOVIQ backup."
        );
      }

      event.target.value = "";
    };

    reader.readAsText(file);
  };

  const resetSettings = () => {
    if (
      !window.confirm(
        "Are you sure you want to reset all settings to their defaults?"
      )
    ) {
      return;
    }

    setSettings(defaultSettings);
    localStorage.setItem(
      SETTINGS_KEY,
      JSON.stringify(defaultSettings)
    );

    setSavedMessage("Settings have been reset.");
  };

  const inputStyle = {
    width: "100%",
    padding: "12px",
    background: "#171717",
    border: "1px solid #303030",
    borderRadius: "8px",
    color: "#fff",
    outline: "none",
    boxSizing: "border-box",
    fontSize: "14px"
  };

  const labelStyle = {
    display: "flex",
    flexDirection: "column",
    gap: "8px",
    color: "#aaa",
    fontSize: "13px",
    marginBottom: "18px"
  };

  const panelStyle = {
    background: "#171717",
    border: "1px solid #292929",
    borderRadius: "12px",
    padding: "22px",
    marginBottom: "18px"
  };

  const buttonStyle = {
    background: "#A9EF26",
    color: "#111",
    border: "none",
    borderRadius: "8px",
    padding: "11px 17px",
    fontWeight: "700",
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "8px",
    cursor: "pointer"
  };

  const renderGeneral = () => (
    <>
      <div style={panelStyle}>
        <h3>Gym Information</h3>
        <p className="settings-muted">
          Manage your gym's basic information.
        </p>

        <label style={labelStyle}>
          Gym Name
          <input
            style={inputStyle}
            value={settings.gymName}
            onChange={e => updateField("gymName", e.target.value)}
            placeholder="Enter gym name"
          />
        </label>

        <label style={labelStyle}>
          Email Address
          <input
            style={inputStyle}
            type="email"
            value={settings.email}
            onChange={e => updateField("email", e.target.value)}
            placeholder="gym@example.com"
          />
        </label>

        <label style={labelStyle}>
          Phone Number
          <input
            style={inputStyle}
            value={settings.phone}
            onChange={e => updateField("phone", e.target.value)}
            placeholder="Enter phone number"
          />
        </label>

        <label style={labelStyle}>
          Gym Address
          <textarea
            style={{ ...inputStyle, minHeight: "85px", resize: "vertical" }}
            value={settings.address}
            onChange={e => updateField("address", e.target.value)}
            placeholder="Enter gym address"
          />
        </label>
      </div>

      <div style={panelStyle}>
        <h3>Gym Logo</h3>
        <p className="settings-muted">
          Upload your gym logo. PNG and JPG images are supported.
        </p>

        <div className="settings-logo-area">
          {settings.logo ? (
            <img
              src={settings.logo}
              alt="Gym logo"
              className="settings-logo-preview"
            />
          ) : (
            <div className="settings-logo-placeholder">
              <ImageIcon size={35} />
              <span>No logo uploaded</span>
            </div>
          )}

          <div>
            <label className="settings-upload-button">
              <Upload size={16} />
              Upload Logo
              <input
                type="file"
                accept="image/*"
                hidden
                onChange={handleLogoUpload}
              />
            </label>

            {settings.logo && (
              <button
                className="settings-remove-logo"
                onClick={() => updateField("logo", "")}
              >
                Remove Logo
              </button>
            )}
          </div>
        </div>
      </div>

      <div style={panelStyle}>
        <h3>System Preferences</h3>

        <label style={labelStyle}>
          Language
          <select
            style={inputStyle}
            value={settings.language}
            onChange={e => updateField("language", e.target.value)}
          >
            <option>English</option>
            <option>Amharic</option>
            <option>Oromo</option>
          </select>
        </label>

        <label style={labelStyle}>
          Currency
          <select
            style={inputStyle}
            value={settings.currency}
            onChange={e => updateField("currency", e.target.value)}
          >
            <option value="ETB">Ethiopian Birr (ETB)</option>
            <option value="USD">US Dollar (USD)</option>
            <option value="EUR">Euro (EUR)</option>
          </select>
        </label>

        <label style={labelStyle}>
          Time Zone
          <select
            style={inputStyle}
            value={settings.timezone}
            onChange={e => updateField("timezone", e.target.value)}
          >
            <option value="Africa/Addis_Ababa">Addis Ababa (EAT)</option>
            <option value="Africa/Nairobi">Nairobi (EAT)</option>
            <option value="UTC">UTC</option>
          </select>
        </label>
      </div>
    </>
  );

  const renderProfile = () => (
    <div style={panelStyle}>
      <h3>Administrator Profile</h3>
      <p className="settings-muted">
        Update the profile information displayed in your system.
      </p>

      <label style={labelStyle}>
        Administrator Name
        <input
          style={inputStyle}
          value={settings.adminName}
          onChange={e => updateField("adminName", e.target.value)}
          placeholder="Enter administrator name"
        />
      </label>

      <label style={labelStyle}>
        Administrator Email
        <input
          style={inputStyle}
          type="email"
          value={settings.adminEmail}
          onChange={e => updateField("adminEmail", e.target.value)}
          placeholder="Enter administrator email"
        />
      </label>

      <div className="settings-security-note">
        <ShieldCheck size={21} />
        <div>
          <strong>Account Security</strong>
          <p>
            Password changes and two-factor authentication must be
            connected to your authentication backend. This page does
            not change your actual login credentials.
          </p>
        </div>
      </div>
    </div>
  );

  const notificationOptions = [
    {
      id: "memberships",
      title: "Membership Notifications",
      description: "Receive updates about new and expiring memberships."
    },
    {
      id: "payments",
      title: "Payment Notifications",
      description: "Receive alerts about payment activities."
    },
    {
      id: "attendance",
      title: "Attendance Notifications",
      description: "Receive updates about member attendance."
    },
    {
      id: "maintenance",
      title: "Equipment Notifications",
      description: "Receive alerts about equipment maintenance."
    },
    {
      id: "system",
      title: "System Notifications",
      description: "Receive important system updates."
    }
  ];

  const renderNotifications = () => (
    <div style={panelStyle}>
      <h3>Notification Preferences</h3>
      <p className="settings-muted">
        Choose which notifications you want to receive.
      </p>

      {notificationOptions.map(option => (
        <div className="settings-notification-row" key={option.id}>
          <div>
            <strong>{option.title}</strong>
            <p>{option.description}</p>
          </div>

          <label className="settings-switch">
            <input
              type="checkbox"
              checked={settings.notifications[option.id]}
              onChange={e =>
                updateNotification(option.id, e.target.checked)
              }
            />
            <span className="settings-slider" />
          </label>
        </div>
      ))}
    </div>
  );

  const renderBackup = () => (
    <>
      <div style={panelStyle}>
        <Database size={30} color="#A9EF26" />
        <h3>Backup Your Data</h3>
        <p className="settings-muted">
          Download a backup of your MOVIQ settings and equipment records.
        </p>

        <button style={buttonStyle} onClick={exportBackup}>
          <Download size={17} />
          Download Backup
        </button>
      </div>

      <div style={panelStyle}>
        <Upload size={30} color="#A9EF26" />
        <h3>Restore Data</h3>
        <p className="settings-muted">
          Restore settings and equipment records from a previous MOVIQ
          backup JSON file.
        </p>

        <label className="settings-upload-button">
          <Upload size={16} />
          Choose Backup File
          <input
            type="file"
            accept=".json,application/json"
            hidden
            onChange={importBackup}
          />
        </label>
      </div>

      <div style={panelStyle}>
        <RotateCcw size={28} color="#FFB547" />
        <h3>Reset Settings</h3>
        <p className="settings-muted">
          Restore the settings on this page to their default values.
          This does not delete equipment records.
        </p>

        <button
          className="settings-reset-button"
          onClick={resetSettings}
        >
          <RotateCcw size={16} />
          Reset Settings
        </button>
      </div>

      {backupMessage && (
        <div className="settings-success">
          {backupMessage}
        </div>
      )}
    </>
  );

  const renderAbout = () => (
    <div style={panelStyle}>
      <div className="settings-about-logo">
        <SettingsIcon size={38} color="#A9EF26" />
      </div>

      <h2>MOVIQ Gym & Fitness</h2>
      <p className="settings-muted">
        Gym & Fitness Management System
      </p>

      <div className="settings-about-details">
        <div>
          <span>Application</span>
          <strong>MOVIQ</strong>
        </div>
        <div>
          <span>Version</span>
          <strong>1.0.0</strong>
        </div>
        <div>
          <span>Platform</span>
          <strong>Web Application</strong>
        </div>
        <div>
          <span>Storage</span>
          <strong>Browser Local Storage</strong>
        </div>
      </div>

      <p className="settings-muted">
        Manage gym operations, memberships, attendance, payments,
        and equipment from one place.
      </p>
    </div>
  );

  return (
    <div className="settings-page">
      <style>{`
        .settings-page {
          width: 100%;
          color: #fff;
          font-family: inherit;
        }

        .settings-header {
          display: flex;
          align-items: center;
          gap: 13px;
          margin-bottom: 24px;
        }

        .settings-header-icon {
          color: #A9EF26;
          width: 38px;
          height: 38px;
        }

        .settings-header h2 {
          margin: 0 0 6px;
          font-size: 25px;
        }

        .settings-muted {
          color: #999;
          font-size: 13px;
          line-height: 1.6;
        }

        .settings-layout {
          display: grid;
          grid-template-columns: 220px minmax(0, 1fr);
          gap: 20px;
          align-items: start;
        }

        .settings-sidebar {
          background: #171717;
          border: 1px solid #292929;
          border-radius: 12px;
          padding: 10px;
        }

        .settings-tab {
          display: flex;
          align-items: center;
          gap: 12px;
          width: 100%;
          padding: 13px;
          background: transparent;
          color: #aaa;
          border: none;
          border-radius: 8px;
          cursor: pointer;
          text-align: left;
          font-size: 13px;
          font-weight: 600;
          margin-bottom: 5px;
        }

        .settings-tab:hover {
          background: #222;
          color: #fff;
        }

        .settings-tab.active {
          background: #A9EF26;
          color: #111;
        }

        .settings-content {
          min-width: 0;
        }

        .settings-content h3 {
          margin: 0 0 8px;
          font-size: 17px;
        }

        .settings-logo-area {
          display: flex;
          align-items: center;
          gap: 20px;
          flex-wrap: wrap;
        }

        .settings-logo-preview,
        .settings-logo-placeholder {
          width: 105px;
          height: 105px;
          border-radius: 10px;
          object-fit: contain;
          background: #222;
          border: 1px solid #333;
        }

        .settings-logo-placeholder {
          display: flex;
          flex-direction: column;
          justify-content: center;
          align-items: center;
          gap: 8px;
          color: #888;
          font-size: 11px;
        }

        .settings-upload-button {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          background: #A9EF26;
          color: #111;
          border-radius: 8px;
          padding: 11px 15px;
          cursor: pointer;
          font-size: 13px;
          font-weight: 700;
        }

        .settings-remove-logo {
          display: block;
          margin-top: 10px;
          background: transparent;
          color: #ff6868;
          border: none;
          cursor: pointer;
          font-size: 12px;
        }

        .settings-notification-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 15px;
          padding: 18px 0;
          border-bottom: 1px solid #303030;
        }

        .settings-notification-row:last-child {
          border-bottom: none;
        }

        .settings-notification-row strong {
          font-size: 14px;
        }

        .settings-notification-row p {
          color: #999;
          font-size: 12px;
          margin: 6px 0 0;
        }

        .settings-switch {
          position: relative;
          display: inline-block;
          width: 43px;
          height: 23px;
          flex-shrink: 0;
        }

        .settings-switch input {
          opacity: 0;
          width: 0;
          height: 0;
        }

        .settings-slider {
          position: absolute;
          cursor: pointer;
          inset: 0;
          background: #444;
          border-radius: 30px;
          transition: .2s;
        }

        .settings-slider:before {
          content: "";
          position: absolute;
          height: 17px;
          width: 17px;
          left: 3px;
          bottom: 3px;
          background: white;
          border-radius: 50%;
          transition: .2s;
        }

        .settings-switch input:checked + .settings-slider {
          background: #A9EF26;
        }

        .settings-switch input:checked + .settings-slider:before {
          transform: translateX(20px);
          background: #111;
        }

        .settings-security-note {
          display: flex;
          gap: 13px;
          padding: 16px;
          background: #20251b;
          border: 1px solid #3a4b25;
          border-radius: 9px;
          color: #A9EF26;
        }

        .settings-security-note p {
          color: #aaa;
          font-size: 12px;
          line-height: 1.6;
          margin-bottom: 0;
        }

        .settings-reset-button {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 11px 15px;
          background: #392020;
          color: #ff7777;
          border: 1px solid #633333;
          border-radius: 8px;
          cursor: pointer;
          font-weight: 700;
        }

        .settings-success {
          padding: 13px;
          background: #203018;
          color: #A9EF26;
          border: 1px solid #425d2b;
          border-radius: 8px;
          font-size: 13px;
          margin-bottom: 15px;
        }

        .settings-save-row {
          display: flex;
          justify-content: flex-end;
          align-items: center;
          gap: 15px;
          margin-top: 15px;
          flex-wrap: wrap;
        }

        .settings-about-logo {
          width: 75px;
          height: 75px;
          background: #20251b;
          border: 1px solid #3a4b25;
          border-radius: 15px;
          display: grid;
          place-items: center;
          margin-bottom: 18px;
        }

        .settings-about-details {
          margin: 22px 0;
          border-top: 1px solid #303030;
        }

        .settings-about-details div {
          display: flex;
          justify-content: space-between;
          gap: 12px;
          padding: 14px 0;
          border-bottom: 1px solid #303030;
          font-size: 13px;
        }

        .settings-about-details span {
          color: #999;
        }

        .settings-about-details strong {
          color: #fff;
          text-align: right;
        }

        @media(max-width: 750px) {
          .settings-layout {
            grid-template-columns: 1fr;
          }

          .settings-sidebar {
            display: flex;
            overflow-x: auto;
            gap: 5px;
          }

          .settings-tab {
            width: auto;
            min-width: max-content;
            margin: 0;
          }
        }
      `}</style>

      <div className="settings-header">
        <SettingsIcon className="settings-header-icon" />
        <div>
          <h2>
            <span style={{ color: "#fff" }}>Settings</span>
          </h2>
          <div className="settings-muted">
            Manage your gym and application preferences
          </div>
        </div>
      </div>

      <div className="settings-layout">
        <div className="settings-sidebar">
          {tabs.map(tab => {
            const Icon = tab.icon;

            return (
              <button
                key={tab.id}
                className={`settings-tab ${
                  activeTab === tab.id ? "active" : ""
                }`}
                onClick={() => setActiveTab(tab.id)}
              >
                <Icon size={18} />
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="settings-content">
          {activeTab === "general" && renderGeneral()}
          {activeTab === "profile" && renderProfile()}
          {activeTab === "notifications" && renderNotifications()}
          {activeTab === "backup" && renderBackup()}
          {activeTab === "about" && renderAbout()}

          {["general", "profile", "notifications"].includes(activeTab) && (
            <div className="settings-save-row">
              {savedMessage && (
                <span className="settings-muted">
                  <CheckCircle
                    size={15}
                    color="#A9EF26"
                    style={{
                      verticalAlign: "middle",
                      marginRight: 5
                    }}
                  />
                  {savedMessage}
                </span>
              )}

              <button style={buttonStyle} onClick={saveSettings}>
                <Save size={16} />
                Save Changes
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
