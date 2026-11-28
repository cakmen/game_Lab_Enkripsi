import test from 'node:test';
import assert from 'node:assert/strict';
import {
  applyRoomCompletion,
  caesarDecrypt,
  caesarEncrypt,
  calculateScoreBreakdown,
  createInitialProgress,
  evaluateKeyStrength,
  formatDuration,
  getPredikat,
  getSafeHomeUrl,
  getTotalAggregatedScore,
  LEARNING_MATERIALS,
  parseSavedProgress,
  resolveRoomCollision,
  ROOMS,
  substitutionEncrypt,
} from './cryptoLogic';

test('getSafeHomeUrl accepts safe URLs and rejects unsafe schemes', () => {
  assert.equal(getSafeHomeUrl('?home=/beranda'), '/beranda');
  assert.equal(getSafeHomeUrl('?beranda=https://lumi.example.com/'), 'https://lumi.example.com/');
  assert.equal(getSafeHomeUrl('?home=javascript:alert(1)'), null);
  assert.equal(getSafeHomeUrl('?home=//evil.example.com'), null);
  assert.equal(getSafeHomeUrl(''), null);
});

test('Caesar cipher encrypts and decrypts correctly', () => {
  assert.equal(caesarEncrypt('RAHASIA', 3), 'UDKDVLD');
  assert.equal(caesarDecrypt('UDKDVLD', 3), 'RAHASIA');
  assert.equal(caesarDecrypt('GDWD', 3), 'DATA');
  assert.equal(caesarEncrypt('KUNCI', 3), 'NXQFL');
});

test('Substitution cipher maps letters cleanly while preserving spaces', () => {
  const customAlphabet = 'QWERTYUIOPASDFGHJKLZXCVBNM';
  assert.equal(substitutionEncrypt('ABC Z', customAlphabet), 'QWE M');
});

test('Key strength evaluator distinguishes weak and strong keys', () => {
  const weak = evaluateKeyStrength('1234');
  assert.equal(weak.level, 'Lemah');

  const strong = evaluateKeyStrength('KunciL4b#Aman26');
  assert.equal(strong.level, 'Kuat');
  assert.ok(strong.score >= 75);
});

test('All 5 rooms have 3 valid stations, unobstructed spawns, and single correct answers', () => {
  assert.equal(ROOMS.length, 5);
  for (const room of ROOMS) {
    assert.equal(room.stations.length, 3);
    assert.equal(room.crystals.length, 3);

    // Verify spawn position is clear of obstacles and walls
    const resolvedSpawn = resolveRoomCollision(room.spawnPos.x, room.spawnPos.z, 0.55, room);
    assert.equal(resolvedSpawn.x, room.spawnPos.x, `Room ${room.id} spawn X blocked`);
    assert.equal(resolvedSpawn.z, room.spawnPos.z, `Room ${room.id} spawn Z blocked`);

    for (const station of room.stations) {
      assert.equal(station.options.length, 3);
      const correctCount = station.options.filter((o) => o.isCorrect).length;
      assert.equal(correctCount, 1, `Station ${station.id} must have exactly 1 correct option`);

      const resolvedStation = resolveRoomCollision(station.position.x, station.position.z, 0.6, room);
      assert.equal(resolvedStation.x, station.position.x, `Station ${station.id} overlaps obstacle X`);
      assert.equal(resolvedStation.z, station.position.z, `Station ${station.id} overlaps obstacle Z`);
    }
  }
});

test('Collision resolver clamps player inside walls and pushes out of obstacles', () => {
  const room1 = ROOMS[0];
  const clamped = resolveRoomCollision(99, -99, 0.55, room1);
  assert.ok(clamped.x < room1.roomWidth / 2);
  assert.ok(clamped.z > -room1.roomDepth / 2);

  // Center of holotable in room 1 is (0, 0.5)
  const pushed = resolveRoomCollision(0, 0.5, 0.55, room1);
  assert.ok(pushed.x !== 0 || pushed.z !== 0.5);
});

test('Learning materials cover all 11 required SMP topics', () => {
  assert.equal(LEARNING_MATERIALS.length, 11);
});

test('Scoring prioritizes understanding and accuracy over speed', () => {
  const highAccuracySlow = calculateScoreBreakdown({
    correctAnswers: 3,
    totalAttempts: 3,
    puzzlesSolved: 3,
    crystalsCollected: 3,
    hintsUsed: 0,
    elapsedSeconds: 560,
  });

  const lowAccuracyFast = calculateScoreBreakdown({
    correctAnswers: 1,
    totalAttempts: 4,
    puzzlesSolved: 1,
    crystalsCollected: 1,
    hintsUsed: 2,
    elapsedSeconds: 30,
  });

  assert.ok(highAccuracySlow.totalScore > lowAccuracyFast.totalScore);
  assert.equal(highAccuracySlow.accuracyPercent, 100);
  assert.equal(highAccuracySlow.predikat, 'Master Keamanan Cyber Lab');
  assert.equal(getPredikat(75), 'Penjaga Data Andal');
});

test('Room unlocking and localStorage progress persistence work accurately', () => {
  let progress = createInitialProgress();
  assert.equal(progress.unlockedRoom, 1);

  progress = applyRoomCompletion(progress, 1, {
    score: 1320,
    timeSeconds: 75,
    crystals: 3,
    correctAnswers: 3,
    attempts: 3,
    hintsUsed: 0,
    puzzlesSolved: 3,
  });

  assert.equal(progress.unlockedRoom, 2);
  assert.deepEqual(progress.completedRooms, [1]);
  assert.equal(getTotalAggregatedScore(progress), 1320);

  const restored = parseSavedProgress(JSON.stringify(progress));
  assert.equal(restored.unlockedRoom, 2);
  assert.equal(restored.roomScores[1], 1320);

  const fallback = parseSavedProgress('{broken-json');
  assert.equal(fallback.unlockedRoom, 1);
  assert.equal(formatDuration(75), '01:15');
});
