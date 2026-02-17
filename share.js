// Export/Import/Compare functionality

function exportData() {
  const data = loadData();
  const exportObj = {
    user: data.user,
    workouts: data.workouts,
    exportedAt: new Date().toISOString()
  };
  return JSON.stringify(exportObj, null, 2);
}

function importBuddyData(jsonStr) {
  let parsed;
  try {
    parsed = JSON.parse(jsonStr);
  } catch (e) {
    throw new Error("Invalid JSON. Make sure you copied the full export text.");
  }
  if (!parsed.user || !parsed.user.name) {
    throw new Error("Export data is missing a user name.");
  }
  if (!Array.isArray(parsed.workouts)) {
    throw new Error("Export data is missing workouts array.");
  }
  const data = loadData();
  data.buddies[parsed.user.name] = { workouts: parsed.workouts };
  saveData(data);
  return parsed.user.name;
}

function getBuddyNames() {
  const data = loadData();
  return Object.keys(data.buddies);
}

function removeBuddy(name) {
  const data = loadData();
  delete data.buddies[name];
  saveData(data);
}

async function copyToClipboard(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch (e) {
    // Fallback
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.left = "-9999px";
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand("copy");
      document.body.removeChild(ta);
      return true;
    } catch (e2) {
      document.body.removeChild(ta);
      return false;
    }
  }
}
