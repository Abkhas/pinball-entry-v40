// Modes: the six tide chores. Each completion pays 25,000 and lights its
// pip; finishing all six lights the TIDE MASTER bonus and banks 50,000.
import { AWARD } from './constants.js';
import { addPopup, completeMission, missionsDoneCount } from './state.js';

export const ALL_MISSIONS_BONUS = 50000;

export function checkMissionProgress(state) {
  if (state.missionProgress.grind >= 50000) completeMission(state, 'grind');
  if (state.missionProgress.buoys.size === 3) completeMission(state, 'buoys');
  if (state.multiplier >= 5) completeMission(state, 'mult');
  if (missionsDoneCount(state) === 6 && !state.tideMaster) {
    state.tideMaster = true;
    state.score += ALL_MISSIONS_BONUS;
    addPopup(state, 512, 200, 'TIDE MASTER +50,000', '#fffbe8');
    state.message = 'TIDE MASTER — ALL SIX CHORES DONE';
    state.messageTimer = 3;
  }
}

// The mission banner line the HUD prints under the tide meter.
export function missionSummary(state) {
  const done = missionsDoneCount(state);
  const next = state.missions.find((m) => !m.done);
  return {
    done,
    total: state.missions.length,
    next: next ? next.name : 'ALL DONE',
  };
}

export function awardMission(state, id, x, y) {
  if (!completeMission(state, id)) return false;
  state.score += AWARD.mission;
  if (x !== undefined) addPopup(state, x, y, 'MISSION +' + AWARD.mission.toLocaleString('en-US'), '#7fc24a');
  return true;
}
