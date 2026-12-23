const profiles = require('../models/profileModel');

function list(req, res) {
  res.json(profiles.getAll());
}

function getOne(req, res) {
  res.json(req.profile);
}

function create(req, res) {
  const profile = profiles.create(req.profileData);
  res.status(201).location('/api/profiles/' + profile.id).json(profile);
}

function update(req, res) {
  const profile = profiles.update(req.profile, req.profileData);
  res.json(profile);
}

function remove(req, res) {
  profiles.remove(req.profile);
  res.json({ message: 'Profile deleted.', id: req.profile.id });
}

module.exports = { list, getOne, create, update, remove };
