# UML умного дома

## Диаграмма классов

[Открыть в Mermaid Live](https://mermaid.live/edit#pako:eNqVVMFKw0AQ_ZUlpxZtP6BIL9qLFARbb162yZguJJuy2S1KLWgLehHFP6miKK3YX9j9IyfZGBIboc1pmXlv3sy8zU4cN_LAaRHHDWgcHzHqCxqec4KfxwS4kkWcdE9tJMWQwygMKffIxAaTbw8uwVUSanUbmxbxJ4MYxBhEiaBGHkU8jIHLKlIm0knrRmWuULzm2nwVtR_5fgBd5g_lrq32QPap8GFnYqpW6p-GIGipLQhHGJJKQA94HIkSPGAh7uOMM7nTmjpJIi5RYjWIXcEGUIuyxdcL2ZEaBCwe_l_xOFKC02CLLuzhd1MH141GxeorQH-XXILkhjeb7ZzWIvpDL_TazM2tXuLp3cwsq8LrRqNt7Uhoa4Te6HckrcyjuS9SN7xOiEUfMtU3vTDPZkbMHdZZmQfLtgpJk5kFiZiZ6xe90p96iadcyF6F7bAbl2Q7Wv6LpQsuDFGVzhy2qax0MnuOahGs_YrTvulv_YUzP1klZ584OEpImYcvxsSRQwjTt8ODC6oC6UwRQNG93hV3MS6FAozY25M9LVl4-gMpI6Bd)

```mermaid
classDiagram
    direction LR
    class Command {
        +execute()
    }
    class Observer {
        +update(event)
    }
    class CommandExecutor {
        +run(command)
    }
    class ToggleLightCommand {
        +execute()
    }
    class SetTargetCommand {
        +execute()
    }
    class Light
    class Camera
    class TemperatureSensor
    class ClimateUnit {
        +update(event)
    }
    class Events {
        +subscribe(observer)
        +publish(event)
    }
    class Journal {
        +update(event)
    }

    Command <|-- ToggleLightCommand
    Command <|-- SetTargetCommand
    CommandExecutor ..> Command : запускает
    ToggleLightCommand --> Light : переключает
    SetTargetCommand --> ClimateUnit : задаёт цель
    Light ..> Events : публикует
    Camera ..> Events : публикует
    TemperatureSensor ..> Events : публикует
    Observer <|-- ClimateUnit
    Observer <|-- Journal
    Events --> Observer : уведомляет
```

## Диаграмма последовательности

[Открыть в Mermaid Live](https://mermaid.live/edit#pako:eNqNVE1v00AQ_Ssjn9tDOCEfegFuiEvVWy8rZ0ktESfY64qqqtSkhxyKyocQICQE5crFDbXiJq0j5RfM_iPe7Dq0IkElBzuevPfmzZuND4Oo19ZBSEGmX-Y6ifTjWHVS1d1NCB8VmV5KO5lOSWXE37jmmX3NE9zHXNghl_LssX2VmjiK-yox9OSVjnKhCuuzHfBcmHzD1ZJDPEXpmgsUL1cFnsadPePY5-hU2iG1VkHbOsmaHh_EjR1xxdM1bvZ1YjLvBd4vb50TrNV8YU9RqPhqlbqTxN7GF9ivxK8drnHb6zjQR3tijzFQwbPdxMOe9Yym3r72KW4AGRJ_B24EXM0l2ROeg1RgzBlMISIuPVUIm1tbyyxDMfEnMi4IoZZglkhyZs9keETgRnKJeZElG0Iu01C2eD_NYaW5iy68XQNuDc--45umhwNJBzfdJzicQ3UA1cVPfm-P_bi4ni3WBOPX2ERzDnFBF3zVBAStAvM20ZBb3XUzuywdkdtTr-mV7tr-sQpGcpK5LEm-DuhBi6BfU-shLYpH947kzvIUhYnbRGXf_EWRM_PP1phhgrKfBgZEslk3aHetf8WPI2GSO1G_3M7G_5P4Wx4jpdqfVpRH8DCA5UrSDzYo6Oq0q-I2_vaHgdnTXfcCaOvnKn9hgiMAFI7M9kESoW7SXKOS99vKLF8OTfnoNwaELl4)

```mermaid
sequenceDiagram
    actor User as Пользователь
    participant Executor as Исполнитель команд
    participant Light as Свет 1
    participant Sensor as Датчик
    participant Events as Издатель событий
    participant Unit as Климат
    participant Log as Журнал

    Note over User,Log: Ручное управление
    User->>Executor: Команда переключить свет
    Executor->>Light: Переключить свет
    Light->>Events: Свет включён
    Events->>Log: Запись «Вручную»

    Note over Sensor,Log: Случайное падение температуры
    Sensor->>Events: Температура упала с 21 до 18 °C
    Events->>Log: Запись показания
    Events->>Unit: Температура изменилась
    Unit->>Events: Начат нагрев
    Events->>Log: Запись «Автоматически»
```
