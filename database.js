const fs = require('fs');
const path = './database.json';

let data = { groups: {}, users: {} };

// لو الملف ما موجود انشئو
if (!fs.existsSync(path)) {
  fs.writeFileSync(path, JSON.stringify(data, null, 2));
} else {
  try { data = JSON.parse(fs.readFileSync(path, 'utf8')); } catch { data = { groups: {}, users: {} }; }
}

function save() {
  fs.writeFileSync(path, JSON.stringify(data, null, 2));
}

function registerGroup(groupId, addedBy, name) {
  // كل شخص مسموح ليهو 3 قروبات بس
  const userGroups = Object.values(data.groups).filter(g => g.addedBy === addedBy);
  if (userGroups.length >= 3 && !data.groups[groupId]) {
    return { ok: false, reason: 'limit' };
  }
  data.groups[groupId] = { id: groupId, addedBy, name, addedAt: Date.now() };
  save();
  return { ok: true };
}

function getGroup(groupId) {
  return data.groups[groupId] || null;
}

function updateGroupInfo(groupId, info) {
  if (!data.groups[groupId]) return;
  data.groups[groupId] = { ...data.groups[groupId], ...info };
  save();
}

module.exports = { registerGroup, getGroup, updateGroupInfo };