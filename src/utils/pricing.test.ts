import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateEstimatedPrice, HOURLY_STUDIO_RATE, SERVICE_OPTIONS } from './pricing';

test('Hourly studio rate is 20 euros', () => {
  assert.equal(HOURLY_STUDIO_RATE, 20);
  const rec1h = calculateEstimatedPrice('recording_hourly', 1);
  assert.equal(rec1h.total, 20);

  const rec4h = calculateEstimatedPrice('recording_hourly', 4);
  assert.equal(rec4h.total, 80);
});

test('Messina special packages calculate correctly', () => {
  // Pack 4h Messina: 90 euros base
  const pack4h = calculateEstimatedPrice('pack_4h_messina', 4);
  assert.equal(pack4h.total, 90);

  // Pack 4h with 1 extra hour: 90 + 20 = 110
  const pack4hExtra = calculateEstimatedPrice('pack_4h_messina', 5);
  assert.equal(pack4hExtra.total, 110);

  // Day-Slot 8h Messina: 150 euros base
  const daySlot8h = calculateEstimatedPrice('pack_8h_day_messina', 8);
  assert.equal(daySlot8h.total, 150);

  // Pack Weekend 16h: 300 euros base
  const pack16h = calculateEstimatedPrice('pack_weekend_16h', 16);
  assert.equal(pack16h.total, 300);
});

test('Mix & Master is 60 euros (includes 1h REC) plus extra hours at 20 euro/hour', () => {
  const mm1h = calculateEstimatedPrice('mix_master', 1);
  assert.equal(mm1h.base, 60);
  assert.equal(mm1h.extraHoursCost, 0);
  assert.equal(mm1h.total, 60);

  const mm2h = calculateEstimatedPrice('mix_master', 2);
  assert.equal(mm2h.base, 60);
  assert.equal(mm2h.extraHoursCost, 20);
  assert.equal(mm2h.total, 80);
});

test('Solo Master is 30 euros and Solo Mix Online is 45 euros', () => {
  assert.equal(calculateEstimatedPrice('solo_master').total, 30);
  assert.equal(calculateEstimatedPrice('solo_mix_online').total, 45);
});

test('Brano Completo packages include 1h REC (150e non-esclusivo, +20e/h) and 2h REC (250e esclusivo, +25e/h)', () => {
  const nonExclusive = calculateEstimatedPrice('brano_completo_non_esclusivo', 1);
  assert.equal(nonExclusive.total, 150);

  const nonExclusiveExtraHour = calculateEstimatedPrice('brano_completo_non_esclusivo', 2);
  assert.equal(nonExclusiveExtraHour.total, 170); // 150 + 1h extra at 20

  const exclusive = calculateEstimatedPrice('brano_completo_esclusivo', 2);
  assert.equal(exclusive.total, 250);

  const exclusiveExtraHour = calculateEstimatedPrice('brano_completo_esclusivo', 4);
  assert.equal(exclusiveExtraHour.total, 300); // 250 + 2h extra at 25
});

test('Produzione pricing is 50 euros without exclusivity and 250 euros with total exclusivity', () => {
  assert.equal(calculateEstimatedPrice('produzione_non_esclusiva').total, 50);
  assert.equal(calculateEstimatedPrice('produzione_esclusiva').total, 250);
});

test('All 11 service options exist in catalog', () => {
  assert.equal(SERVICE_OPTIONS.length, 11);
});
