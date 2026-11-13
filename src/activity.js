
const STORAGE_KEY = "moviqRecentActivities";

export const getRecentActivities = () => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : [];
  } catch {
    return [];
  }
};

export const logActivity = (activity) => {
  const newActivity = {
    id: `activity-${Date.now()}`,
    ...activity,
    createdAt: new Date().toISOString(),
  };

  const updated = [
    newActivity,
    ...getRecentActivities(),
  ].slice(0, 30);

  localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));

  window.dispatchEvent(
    new CustomEvent("moviqActivityUpdated", {
      detail: updated,
    })
  );
};
