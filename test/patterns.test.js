import test from 'node:test';
import assert from 'node:assert/strict';
import { Activity } from '../library/elements/Activity.js';
import { ActivityCreator, MuseumCreator, FoodCreator, OutdoorCreator } from '../library/creators/ActivityCreator.js';
import { CityStyleFactory, NatureStyleFactory } from '../library/factories/TravelStyleFactory.js';
import { TripBuilder } from '../library/builders/TripBuilder.js';
import { TripStore } from '../library/store/TripStore.js';

test('фабричний метод створює різні типи через спільний сценарій', () => {
  const items = [];
  const plan = { addActivity: activity => items.push(activity) };
  const creators = [new MuseumCreator(), new FoodCreator(), new OutdoorCreator()];
  creators.forEach((creator, index) => creator.addTo(plan, `Зупинка ${index + 1}`));
  assert.deepEqual(items.map(item => item.type), ['museum', 'food', 'outdoor']);
  assert.ok(items.every(item => item instanceof Activity));
  assert.throws(() => new ActivityCreator().createActivity(), /Підклас/);
});

test('абстрактні фабрики дають цілісні, різні набори послуг', () => {
  const city = new CityStyleFactory().createKit();
  const nature = new NatureStyleFactory().createKit();
  assert.notEqual(city.transport.name, nature.transport.name);
  assert.notEqual(city.stay.name, nature.stay.name);
  assert.ok(city.tip && nature.tip);
});

test('будівельник рахує загальний бюджет і тривалість', () => {
  const item = new MuseumCreator().createActivity('Замок');
  const trip = new TripBuilder().setDestination(' Луцьк ').setDate('2026-11-14').setStyle('city').addActivity(item).build();
  assert.equal(trip.destination, 'Луцьк');
  assert.equal(trip.duration, 90);
  assert.equal(trip.totalCost, 300 + 120 + 1600);
  assert.throws(() => new TripBuilder().setDestination('Луцьк').setDate('2026-11-14').build(), /активність/);
  assert.throws(() => new TripBuilder().setDestination('Луцьк').setDate('2026-02-30').addActivity(item).build(), /дату/);
});

test('прототип зберігає дані та створює нову незалежну сутність', () => {
  const original = new OutdoorCreator().createActivity('Парк');
  const copy = original.clone({ title: 'Інший парк' });
  assert.notEqual(copy.id, original.id);
  assert.equal(copy.type, original.type);
  assert.equal(original.title, 'Парк');
  assert.equal(copy.title, 'Інший парк');
});

test('одинак спільно зберігає стан і відновлює його зі сховища', () => {
  const data = new Map();
  const storage = { getItem: key => data.get(key), setItem: (key, value) => data.set(key, value) };
  data.set('patterns2022.trip.v1', JSON.stringify({
    destination: 'Львів', date: '2026-11-14', style: 'nature',
    activities: [new MuseumCreator().createActivity('Музей').toJSON()]
  }));
  const first = TripStore.getInstance(storage);
  const second = TripStore.getInstance(storage);
  assert.equal(first, second);
  assert.equal(first.getState().destination, 'Львів');
  assert.equal(first.getState().activities[0].title, 'Музей');
  first.clear();
  first.updateDetails({ destination: 'Київ', date: '2026-11-14' });
  first.addActivity(new FoodCreator().createActivity('Кав’ярня'));
  assert.equal(second.getState().activities.length, 1);
  assert.equal(JSON.parse(data.values().next().value).destination, 'Київ');
});
