// Abstract Factory: each concrete factory supplies a compatible travel kit.
export class TravelStyleFactory {
  createTransport() { throw new Error('Реалізуйте createTransport().'); }
  createStay() { throw new Error('Реалізуйте createStay().'); }
  createTip() { throw new Error('Реалізуйте createTip().'); }

  createKit() {
    return {
      transport: this.createTransport(),
      stay: this.createStay(),
      tip: this.createTip()
    };
  }
}

export class CityStyleFactory extends TravelStyleFactory {
  createTransport() { return { name: 'Громадський транспорт', dailyCost: 120, icon: '🚊' }; }
  createStay() { return { name: 'Готель у центрі', dailyCost: 1600, icon: '🏨' }; }
  createTip() { return 'Плануйте відвідування популярних місць на ранок.'; }
}

export class NatureStyleFactory extends TravelStyleFactory {
  createTransport() { return { name: 'Орендований велосипед', dailyCost: 350, icon: '🚲' }; }
  createStay() { return { name: 'Садиба біля природи', dailyCost: 1100, icon: '🏡' }; }
  createTip() { return 'Візьміть воду та перевірте погоду перед виїздом.'; }
}

export const travelStyleFactories = {
  city: new CityStyleFactory(),
  nature: new NatureStyleFactory()
};
