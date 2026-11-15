import { TripStore } from './library/store/TripStore.js';
import { activityCreators } from './library/creators/ActivityCreator.js';
import { travelStyleFactories } from './library/factories/TravelStyleFactory.js';
import { TripBuilder } from './library/builders/TripBuilder.js';

const store = TripStore.getInstance();
const $ = selector => document.querySelector(selector);
const money = value => `${new Intl.NumberFormat('uk-UA').format(value)} ₴`;
const escapeHtml = value => String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
let toastTimer;

function showToast(message) {
  const toast = $('#toast');
  toast.textContent = message;
  toast.classList.add('visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('visible'), 3500);
}

function render(state) {
  const kit = travelStyleFactories[state.style].createKit();
  const duration = state.activities.reduce((sum, activity) => sum + activity.duration, 0);
  const cost = state.activities.reduce((sum, activity) => sum + activity.cost, 0);
  const icons = { museum: '🏛️', food: '☕', outdoor: '🌿' };

  $('#activity-list').innerHTML = state.activities.length
    ? state.activities.map((activity, index) => `<article class="activity-item">
        <div class="activity-index">${String(index + 1).padStart(2, '0')}</div>
        <div class="activity-type-icon">${icons[activity.type] || '✦'}</div>
        <div class="activity-info"><strong>${escapeHtml(activity.title)}</strong><span>${activity.duration} хв · ${money(activity.cost)}</span></div>
        <div class="activity-actions"><button type="button" data-action="duplicate" data-id="${escapeHtml(activity.id)}" title="Дублювати" aria-label="Дублювати ${escapeHtml(activity.title)}">⧉</button><button type="button" data-action="remove" data-id="${escapeHtml(activity.id)}" title="Видалити" aria-label="Видалити ${escapeHtml(activity.title)}">×</button></div>
      </article>`).join('')
    : '<div class="empty-list"><span>↗</span><p>Тут з’являться ваші зупинки.<br>Почніть із однієї ідеї.</p></div>';

  $('#activity-count').textContent = String(state.activities.length);
  $('#duration').textContent = duration ? `${Math.floor(duration / 60)} год ${duration % 60} хв` : '0 год';
  $('#transport-name').textContent = kit.transport.name;
  $('#stay-name').textContent = kit.stay.name;
  $('#budget').textContent = money(cost + kit.transport.dailyCost + kit.stay.dailyCost);
  $('#summary-description').textContent = state.destination ? `${state.destination} · ${state.style === 'city' ? 'міський ритм' : 'ближче до природи'}` : 'Ваш маршрут починається з першої зупинки.';
}

function createPlan() {
  const state = store.getState();
  const builder = new TripBuilder()
    .setDestination(state.destination)
    .setDate(state.date)
    .setStyle(state.style);
  state.activities.forEach(activity => builder.addActivity(activity));
  return builder.build();
}

function renderPlan(plan) {
  const date = new Intl.DateTimeFormat('uk-UA', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(`${plan.date}T12:00:00`));
  const start = 9 * 60;
  let elapsed = 0;
  const timeline = plan.activities.map((activity, index) => {
    const time = `${String(Math.floor((start + elapsed) / 60)).padStart(2, '0')}:${String((start + elapsed) % 60).padStart(2, '0')}`;
    elapsed += activity.duration + 30;
    return `<li><span class="timeline-time">${time}</span><span class="timeline-dot"></span><div><small>ЗУПИНКА ${String(index + 1).padStart(2, '0')}</small><strong>${escapeHtml(activity.title)}</strong><p>${escapeHtml(activity.notes)}</p><span>${activity.duration} хв · ${money(activity.cost)}</span></div></li>`;
  }).join('');
  $('#result').innerHTML = `<div class="result-intro"><span>ОДИН ДЕНЬ / БАГАТО ВРАЖЕНЬ</span><h3>${escapeHtml(plan.destination)}</h3><p>${escapeHtml(date)} · ${plan.style === 'city' ? 'Міська подорож' : 'Подорож на природу'}</p></div>
    <div class="result-body"><ol class="timeline">${timeline}</ol><div class="result-aside"><div class="result-kit"><span>ВАШ НАБІР</span><p>${plan.kit.transport.icon} ${escapeHtml(plan.kit.transport.name)}</p><p>${plan.kit.stay.icon} ${escapeHtml(plan.kit.stay.name)}</p></div><p class="result-tip">✳ ${escapeHtml(plan.kit.tip)}</p><div class="result-total"><span>Разом за день</span><strong>${money(plan.totalCost)}</strong></div><button type="button" id="copy-button" class="copy-button">Скопіювати план ↗</button></div></div>`;
  $('#result-section').hidden = false;
  $('#result-section').scrollIntoView({ behavior: 'smooth', block: 'start' });
  $('#copy-button').addEventListener('click', async () => {
    const lines = [`${plan.destination} — ${date}`, ...plan.activities.map((activity, index) => `${index + 1}. ${activity.title} (${activity.duration} хв, ${money(activity.cost)})`), `Транспорт: ${plan.kit.transport.name}`, `Проживання: ${plan.kit.stay.name}`, `Разом: ${money(plan.totalCost)}`];
    try { await navigator.clipboard.writeText(lines.join('\n')); showToast('План скопійовано.'); }
    catch { showToast('Не вдалося скопіювати план.'); }
  });
}

function init() {
  const state = store.getState();
  $('#destination').value = state.destination;
  $('#date').value = state.date;
  $(`input[name="style"][value="${state.style}"]`).checked = true;
  render(state);
  store.subscribe(render);

  $('#destination').addEventListener('input', event => { store.updateDetails({ destination: event.target.value }); $('#result-section').hidden = true; });
  $('#date').addEventListener('change', event => { store.updateDetails({ date: event.target.value }); $('#result-section').hidden = true; });
  document.querySelectorAll('input[name="style"]').forEach(input => input.addEventListener('change', event => { store.updateDetails({ style: event.target.value }); $('#result-section').hidden = true; }));
  $('#activity-form').addEventListener('submit', event => {
    event.preventDefault();
    const type = $('#activity-type').value;
    const title = $('#activity-title').value.trim();
    if (!title) return showToast('Укажіть назву зупинки.');
    activityCreators[type].addTo(store, title);
    $('#activity-title').value = '';
    $('#activity-title').focus();
    $('#result-section').hidden = true;
    showToast('Зупинку додано до маршруту.');
  });
  $('#activity-list').addEventListener('click', event => {
    const button = event.target.closest('button[data-action]');
    if (!button) return;
    if (button.dataset.action === 'remove') store.removeActivity(button.dataset.id);
    if (button.dataset.action === 'duplicate') store.duplicateActivity(button.dataset.id);
    $('#result-section').hidden = true;
  });
  $('#sample-button').addEventListener('click', () => {
    activityCreators.museum.addTo(store, 'Історичний музей');
    activityCreators.food.addTo(store, 'Обід у місцевому кафе');
    activityCreators.outdoor.addTo(store, 'Прогулянка старим містом');
    $('#result-section').hidden = true;
    showToast('Приклад маршруту додано.');
  });
  $('#build-button').addEventListener('click', () => {
    try { renderPlan(createPlan()); }
    catch (error) { showToast(error.message); }
  });
}

init();
