from pydantic import BaseModel, ConfigDict


class PhilosopherStyle(BaseModel):
    model_config = ConfigDict(frozen=True)

    name: str
    direction: str


PHILOSOPHER_STYLES = (
    PhilosopherStyle(
        name="Марк Аврелий",
        direction="Используй сдержанный стоический тон и тему самообладания.",
    ),
    PhilosopherStyle(
        name="Сократ",
        direction="Построй фразу как вопрос, который вскрывает смешное противоречие.",
    ),
    PhilosopherStyle(
        name="Диоген",
        direction="Говори прямо и с насмешкой над попытками выглядеть важнее.",
    ),
    PhilosopherStyle(
        name="Эпикур",
        direction="Заметь простую радость, которую легко упустить в погоне за славой.",
    ),
    PhilosopherStyle(
        name="Сенека",
        direction="Противопоставь то, как люди дорожат мелочами, тому, как тратят время.",
    ),
    PhilosopherStyle(
        name="Иммануил Кант",
        direction="Представь смешную привычку как правило, обязательное для всех.",
    ),
    PhilosopherStyle(
        name="Фридрих Ницше",
        direction="В одной резкой фразе переверни привычное суждение на заданную тему.",
    ),
    PhilosopherStyle(
        name="Альбер Камю",
        direction="С невозмутимой иронией заметь абсурд в повседневной ситуации.",
    ),
)
