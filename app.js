// Короткая запись для поиска HTML-элемента по его id.
const byId = id => document.getElementById(id);

// Переключаем вкладки. hidden скрывает раздел, а aria-pressed отмечает активную кнопку.
function showJournal(open) {
  byId('control').hidden = open;
  byId('journal').hidden = !open;
  byId('show-control').setAttribute('aria-pressed', !open);
  byId('show-journal').setAttribute('aria-pressed', open);
}

byId('show-control').onclick = () => showJournal(false);
byId('show-journal').onclick = () => showJournal(true);

// Эти метки показывают в журнале, кто вызвал изменение.
const MANUAL = 'Вручную';
const AUTO = 'Автоматически';

// Общий контракт для всех подписчиков издателя событий.
class Observer {
  update(event) {
    throw new Error('Подкласс Observer должен реализовать update(event)');
  }
}

// Паттерн «Наблюдатель»: Events хранит подписчиков и передаёт каждому событие через update().
// Подписчики в этом проекте — журнал (Journal) и климатическая установка (ClimateUnit).
class Events {
  observers = [];

  subscribe(observer) {
    if (!(observer instanceof Observer)) {
      throw new TypeError('Подписчик должен наследовать Observer');
    }
    this.observers.push(observer);
  }

  // У события одно время, общее для всех подписчиков.
  publish(event) {
    event.time = new Date();
    for (const observer of this.observers) observer.update(event);
  }
}

const events = new Events();

// Светильник хранит своё состояние. При переключении он сообщает об изменении.
class Light {
  on = false;

  constructor(name) {
    this.name = name;
  }

  toggle(source) {
    this.on = !this.on;
    events.publish({ name: this.name, text: this.on ? 'Включён' : 'Выключен', source });
  }
}

// Камера хранит факт присутствия человека у входа. Симулятор меняет этот статус.
class Camera {
  person = false;

  togglePresence() {
    this.person = !this.person;
    events.publish({ name: 'Камера', type: 'presence', present: this.person, source: AUTO });
  }
}

// Датчик хранит текущую температуру и сообщает только о её изменении.
class TemperatureSensor {
  value = 21;

  measure(value) {
    if (value === this.value) return;
    const old = this.value;
    this.value = value;
    events.publish({ name: 'Датчик', type: 'temperature', text: old + ' → ' + value + ' °C', source: AUTO });
  }
}

// Климатическая установка хранит заданную температуру и выбирает режим работы.
class ClimateUnit extends Observer {
  target = 21;
  mode = 'Ожидание';

  constructor(sensor) {
    super();
    this.sensor = sensor;
  }

  // Пересчитываем режим, когда изменилось показание датчика или пользователь задал новую цель.
  update(event) {
    if (event.type !== 'temperature' && event.type !== 'target') return;
    const difference = this.target - this.sensor.value;
    const next = difference > 0 ? 'Нагрев' : difference < 0 ? 'Охлаждение' : 'Ожидание';
    if (next === this.mode) return;
    this.mode = next;
    events.publish({ name: 'Климат', text: next, source: AUTO });
  }

  setTarget(value) {
    if (value === this.target) return;
    this.target = value;
    events.publish({ name: 'Климат', type: 'target', text: 'Цель: ' + value + ' °C', source: MANUAL });
  }
}

// Общий контракт для действий, которые принимает исполнитель команд.
class Command {
  execute() {
    throw new Error('Подкласс Command должен реализовать execute()');
  }
}

// Паттерн «Команда»: объект хранит светильник и источник действия.
// Одна и та же команда работает для нажатия кнопки и случайного события.
class ToggleLightCommand extends Command {
  constructor(light, source) {
    super();
    this.light = light;
    this.source = source;
  }

  execute() {
    this.light.toggle(this.source);
  }
}

// Вторая команда: сохраняет желаемую температуру и передаёт её климатической установке.
class SetTargetCommand extends Command {
  constructor(unit, value) {
    super();
    this.unit = unit;
    this.value = value;
  }

  execute() {
    this.unit.setTarget(this.value);
  }
}

// Исполнитель запускает любую команду через execute() по одному правилу.
class CommandExecutor {
  run(command) {
    if (!(command instanceof Command)) {
      throw new TypeError('Команда должна наследовать Command');
    }
    command.execute();
  }
}

// Подписчик получает события и добавляет новые записи в начало списка.
class Journal extends Observer {
  // Пока человек у входа, храним текущую строку журнала. При уходе допишем время в неё же.
  detection = null;

  update(event) {
    const time = event.time.toLocaleTimeString('ru-RU');
    if (event.type === 'presence' && !event.present) {
      this.detection.textContent = this.detection.textContent.replace(' — сейчас', ' — до ' + time);
      this.detection = null;
      return;
    }

    const entry = document.createElement('li');
    if (event.type === 'presence') {
      entry.textContent = 'Камера: человек обнаружен с ' + time + ' — сейчас';
      this.detection = entry;
    } else {
      entry.textContent = time + ' · ' + event.name + ': ' + event.text + ' · ' + event.source;
    }
    byId('empty').hidden = true;
    byId('entries').prepend(entry);
  }
}

// Создаём устройства и передаём климатической установке её датчик.
const lights = [new Light('Свет 1'), new Light('Свет 2')];
const camera = new Camera();
const sensor = new TemperatureSensor();
const unit = new ClimateUnit(sensor);
const executor = new CommandExecutor();

// Журнал записывает исходное событие первым, затем климат может сообщить о смене режима.
events.subscribe(new Journal());
events.subscribe(unit);

// Привязываем каждую кнопку света к своему светильнику.
lights.forEach((light, index) => {
  const button = byId('light-' + (index + 1));
  button.onclick = () => {
    executor.run(new ToggleLightCommand(light, MANUAL));
    render();
  };
});

// Отправляем команду с числом из формы, если введённое значение прошло проверку.
byId('target-form').onsubmit = event => {
  event.preventDefault();
  const input = byId('target');
  if (!input.checkValidity()) return;
  executor.run(new SetTargetCommand(unit, input.valueAsNumber));
  render();
};

// Обновляем надписи на панели по текущему состоянию устройств.
function render() {
  lights.forEach((light, index) => {
    const button = byId('light-' + (index + 1));
    button.textContent = light.name + (light.on ? ': включён' : ': выключен');
    button.setAttribute('aria-pressed', light.on);
  });
  byId('camera').textContent = camera.person ? 'Человек обнаружен' : 'Человек не обнаружен';
  byId('climate').textContent = 'Датчик: ' + sensor.value + ' °C. Цель: ' + unit.target + ' °C. Климат: ' + unit.mode;
}

// Если галочка включена, симулятор выбирает один из четырёх вариантов:
// переключить первый или второй свет, изменить статус камеры или температуру.
function randomEvent() {
  if (!byId('random').checked) return;
  const choice = Math.floor(Math.random() * 4);
  if (choice < lights.length) {
    executor.run(new ToggleLightCommand(lights[choice], AUTO));
  } else if (choice === 2) {
    camera.togglePresence();
  } else {
    const delta = Math.random() < 0.5 ? -3 : 3;
    sensor.measure(Math.max(10, Math.min(34, sensor.value + delta)));
  }
  render();
}

// Случайное событие проверяем раз в 8 секунд.
// Независимо от галочки климат каждые 3 секунды сдвигает температуру на 1 °C к цели.
setInterval(randomEvent, 8000);
setInterval(() => {
  if (sensor.value === unit.target) return;
  sensor.measure(sensor.value + Math.sign(unit.target - sensor.value));
  render();
}, 3000);

// Показываем начальное состояние сразу при открытии страницы.
render();
