export class Activity {
  constructor({ id = crypto.randomUUID(), type, title, duration, cost, notes = '' }) {
    if (!type || !title?.trim()) throw new Error('Укажіть назву та тип активності.');
    if (!Number.isFinite(duration) || duration <= 0) throw new Error('Тривалість має бути додатною.');
    if (!Number.isFinite(cost) || cost < 0) throw new Error('Вартість не може бути від’ємною.');
    Object.assign(this, { id, type, title: title.trim(), duration, cost, notes });
  }

  // Prototype: a copy gets its own identity and independent editable data.
  clone(changes = {}) {
    return new Activity({ ...structuredClone(this.toJSON()), ...changes, id: crypto.randomUUID() });
  }

  toJSON() {
    return { id: this.id, type: this.type, title: this.title, duration: this.duration, cost: this.cost, notes: this.notes };
  }
}
