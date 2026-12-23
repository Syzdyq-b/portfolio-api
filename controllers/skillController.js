const profiles = require('../models/profileModel');

function list(req, res) {
  res.json(req.profile.skills);
}

function getOne(req, res) {
  res.json(req.skill);
}

function create(req, res) {
  const skill = profiles.addSkill(req.profile, req.skillName);
  res.status(201).location(req.baseUrl + '/' + req.profile.id + '/skills/' + skill.id).json(skill);
}

function update(req, res) {
  res.json(profiles.renameSkill(req.skill, req.skillName));
}

function remove(req, res) {
  profiles.removeSkill(req.profile, req.skill.id);
  res.json({ message: 'Skill deleted.', id: req.skill.id });
}

module.exports = { list, getOne, create, update, remove };
