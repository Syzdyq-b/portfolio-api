const express = require('express');
const profile = require('../controllers/profileController');
const skill = require('../controllers/skillController');
const { loadProfile, loadSkill, validateProfile, validateSkill } =
  require('../middleware/validate');

const router = express.Router();
router.param('id', loadProfile);
router.param('skillId', loadSkill);

router.get('/', profile.list);
router.post('/', validateProfile, profile.create);
router.get('/:id', profile.getOne);
router.put('/:id', validateProfile, profile.update);
router.delete('/:id', profile.remove);

router.get('/:id/skills', skill.list);
router.post('/:id/skills', validateSkill, skill.create);
router.get('/:id/skills/:skillId', skill.getOne);
router.put('/:id/skills/:skillId', validateSkill, skill.update);
router.delete('/:id/skills/:skillId', skill.remove);

module.exports = router;
