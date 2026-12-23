// The data lasts until the server stops. IDs are never reused during a run.
const profiles = [
  {
    id: 1,
    name: 'Dana Nur',
    email: 'dana@example.com',
    title: 'Frontend Developer',
    biography: 'I build accessible websites.',
    skills: [{ id: 1, name: 'HTML' }]
  }
];

let nextProfileId = 2;
let nextSkillId = 2;

function getAll() {
  return profiles;
}

function findById(id) {
  return profiles.find(profile => profile.id === id);
}

function create(fields) {
  const profile = { id: nextProfileId++, ...fields, skills: [] };
  profiles.push(profile);
  return profile;
}

function update(profile, fields) {
  // Only validated profile fields are passed in. Keep the ID and skills.
  Object.assign(profile, fields);
  return profile;
}

function remove(profile) {
  const index = profiles.indexOf(profile);
  if (index !== -1) profiles.splice(index, 1);
}

function findSkill(profile, skillId) {
  return profile.skills.find(skill => skill.id === skillId);
}

function addSkill(profile, name) {
  const skill = { id: nextSkillId++, name };
  profile.skills.push(skill);
  return skill;
}

function renameSkill(skill, name) {
  skill.name = name;
  return skill;
}

function removeSkill(profile, skillId) {
  profile.skills = profile.skills.filter(skill => skill.id !== skillId);
}

module.exports = {
  getAll, findById, create, update, remove,
  findSkill, addSkill, renameSkill, removeSkill
};
