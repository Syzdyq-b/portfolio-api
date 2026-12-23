const profiles = require('../models/profileModel');

function validId(value) {
  return /^[1-9]\d*$/.test(value) && Number.isSafeInteger(Number(value));
}

function loadProfile(req, res, next, value) {
  if (!validId(value)) {
    return res.status(400).json({ error: 'Profile ID must be a positive integer.' });
  }
  req.profile = profiles.findById(Number(value));
  if (!req.profile) {
    return res.status(404).json({ error: 'Profile not found.' });
  }
  next();
}

function loadSkill(req, res, next, value) {
  if (!validId(value)) {
    return res.status(400).json({ error: 'Skill ID must be a positive integer.' });
  }
  req.skill = profiles.findSkill(req.profile, Number(value));
  if (!req.skill) {
    return res.status(404).json({ error: 'Skill not found.' });
  }
  next();
}

function validateProfile(req, res, next) {
  const fields = ['name', 'email', 'title', 'biography'];
  req.profileData = {};
  for (const field of fields) {
    const value = req.body?.[field];
    if (typeof value !== 'string' || !value.trim()) {
      return res.status(400).json({ error: field + ' is required and must be text.' });
    }
    req.profileData[field] = value.trim();
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(req.profileData.email)) {
    return res.status(400).json({ error: 'Enter a valid email address.' });
  }
  next();
}

function validateSkill(req, res, next) {
  const name = req.body?.name;
  if (typeof name !== 'string' || !name.trim()) {
    return res.status(400).json({ error: 'Skill name is required and must be text.' });
  }
  req.skillName = name.trim();
  next();
}

module.exports = { loadProfile, loadSkill, validateProfile, validateSkill };
