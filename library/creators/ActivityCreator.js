import { Activity } from '../elements/Activity.js';

export class ActivityCreator {
  createActivity(_title) {
    throw new Error('Підклас має реалізувати createActivity().');
  }

  // The shared workflow calls a factory method overridden by subclasses.
  addTo(plan, title) {
    const activity = this.createActivity(title);
    plan.addActivity(activity);
    return activity;
  }
}

export class MuseumCreator extends ActivityCreator {
  createActivity(title = 'Музей') {
    return new Activity({ type: 'museum', title, duration: 90, cost: 300, notes: 'Квитки краще придбати заздалегідь.' });
  }
}

export class FoodCreator extends ActivityCreator {
  createActivity(title = 'Місцева кухня') {
    return new Activity({ type: 'food', title, duration: 60, cost: 450, notes: 'Залиште час на спокійний обід.' });
  }
}

export class OutdoorCreator extends ActivityCreator {
  createActivity(title = 'Прогулянка') {
    return new Activity({ type: 'outdoor', title, duration: 120, cost: 0, notes: 'Перевірте прогноз погоди.' });
  }
}

export const activityCreators = {
  museum: new MuseumCreator(),
  food: new FoodCreator(),
  outdoor: new OutdoorCreator()
};
