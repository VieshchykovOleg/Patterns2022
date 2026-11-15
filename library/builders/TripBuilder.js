import { travelStyleFactories } from '../factories/TravelStyleFactory.js';

// Builder assembles and validates a complete itinerary step by step.
export class TripBuilder {
  constructor() { this.trip = { destination: '', date: '', style: 'city', activities: [] }; }

  setDestination(destination) { this.trip.destination = destination.trim(); return this; }
  setDate(date) { this.trip.date = date; return this; }
  setStyle(style) { this.trip.style = style; return this; }
  addActivity(activity) { this.trip.activities.push(activity); return this; }

  build() {
    const { destination, date, style, activities } = this.trip;
    if (!destination) throw new Error('Укажіть місто або місце подорожі.');
    const parsedDate = /^\d{4}-\d{2}-\d{2}$/.test(date) ? new Date(`${date}T12:00:00Z`) : new Date(NaN);
    if (Number.isNaN(parsedDate.getTime()) || parsedDate.toISOString().slice(0, 10) !== date) {
      throw new Error('Укажіть коректну дату подорожі.');
    }
    const factory = travelStyleFactories[style];
    if (!factory) throw new Error('Невідомий стиль подорожі.');
    if (!activities.length) throw new Error('Додайте хоча б одну активність.');
    const kit = factory.createKit();
    const activityCost = activities.reduce((sum, item) => sum + item.cost, 0);
    const duration = activities.reduce((sum, item) => sum + item.duration, 0);
    return Object.freeze({
      destination, date, style, kit,
      activities: activities.map(item => Object.freeze(item.toJSON())),
      activityCost,
      duration,
      totalCost: activityCost + kit.transport.dailyCost + kit.stay.dailyCost
    });
  }
}
