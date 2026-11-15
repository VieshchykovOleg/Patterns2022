import { Activity } from '../elements/Activity.js';

const STORAGE_KEY = 'patterns2022.trip.v1';

// Singleton: all UI components share one state and one persistence boundary.
export class TripStore {
  static #instance;

  static getInstance(storage = globalThis.localStorage) {
    if (!TripStore.#instance) TripStore.#instance = new TripStore(storage);
    return TripStore.#instance;
  }

  constructor(storage) {
    if (TripStore.#instance) return TripStore.#instance;
    this.storage = storage;
    this.listeners = new Set();
    this.state = { destination: '', date: '', style: 'city', activities: [] };
    this.load();
    TripStore.#instance = this;
  }

  load() {
    try {
      const saved = JSON.parse(this.storage?.getItem(STORAGE_KEY) || 'null');
      if (saved && Array.isArray(saved.activities)) {
        this.state = {
          destination: String(saved.destination || ''),
          date: String(saved.date || ''),
          style: saved.style === 'nature' ? 'nature' : 'city',
          activities: saved.activities.map(item => new Activity(item))
        };
      }
    } catch { /* Corrupt old data must not prevent the app from starting. */ }
  }

  getState() {
    return { ...this.state, activities: [...this.state.activities] };
  }

  subscribe(listener) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  #notify() {
    this.storage?.setItem(STORAGE_KEY, JSON.stringify(this.state));
    for (const listener of this.listeners) listener(this.getState());
  }

  updateDetails(details) {
    this.state = { ...this.state, ...details };
    this.#notify();
  }

  addActivity(activity) {
    this.state.activities.push(activity);
    this.#notify();
  }

  removeActivity(id) {
    this.state.activities = this.state.activities.filter(item => item.id !== id);
    this.#notify();
  }

  duplicateActivity(id) {
    const original = this.state.activities.find(item => item.id === id);
    if (!original) throw new Error('Активність не знайдено.');
    const copy = original.clone({ title: `${original.title} — копія` });
    this.addActivity(copy);
    return copy;
  }

  clear() {
    this.state = { destination: '', date: '', style: 'city', activities: [] };
    this.#notify();
  }
}
