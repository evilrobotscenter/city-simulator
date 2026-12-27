import {
    createLifeEvent,
    type LifeEvent,
} from "../events/lifeEvent";
import {
    applyPersonalityFeatureEventRule,
} from "./personalityFeatureEventRuleApplication";
import {
    createPersonalityFeatureEventRule,
    type PersonalityFeatureEventRule,
} from "./personalityFeatureEventRules";
import {
    changeIndividualPersonalityFeature,
} from "./personalityFeatureChanges";
import type {
    IndividualPersonalityFeatureProfile,
} from "./individualPersonalityFeatureProfile";
import {
    addCharacterPersonalityFeatureHistoryRecords,
} from "./personalityFeatureHistoryStore";
import type {
    PersonalityFeatureChangeRecord,
} from "./personalityFeatureHistory";

/**
 * Правила, которые уже признаны значимыми для конкретного участника.
 * Пустой массив означает, что событие не оказывает на него влияния.
 */
export interface PersonalityFeatureEventParticipantInput {
    characterId: string;
    profile: IndividualPersonalityFeatureProfile;
    rules: readonly PersonalityFeatureEventRule[];
}

export interface ProcessPersonalityFeatureLifeEventInput {
    event: LifeEvent;
    participants: readonly PersonalityFeatureEventParticipantInput[];
}

export interface ProcessedPersonalityFeatureParticipant {
    characterId: string;
    profile: IndividualPersonalityFeatureProfile;
    changedCount: number;
}

export interface ProcessPersonalityFeatureLifeEventResult {
    eventId: string;
    alreadyProcessed: boolean;
    participants: ReadonlyArray<ProcessedPersonalityFeatureParticipant>;
    records: ReadonlyArray<PersonalityFeatureChangeRecord>;
}

/** Защита от повторной обработки события в текущем сеансе симуляции. */
const processedEventIds = new Set<string>();

function createHistoryRecordId(
    eventId: string,
    characterId: string,
    ruleId: string,
): string {
    // JSON-кортеж исключает неоднозначность разделителей в пользовательских ID.
    return `life-event-rule:${JSON.stringify([eventId, characterId, ruleId])}`;
}

/**
 * Обрабатывает заранее отобранные правила события для его участников.
 *
 * Модуль не решает, кому событие психологически значимо, не сохраняет профили
 * и не запускает обработку автоматически при регистрации LifeEvent.
 * История записывается пакетом; ID события отмечается обработанным только
 * после успешной записи всего пакета.
 */
export function processPersonalityFeatureLifeEvent(
    input: ProcessPersonalityFeatureLifeEventInput,
): ProcessPersonalityFeatureLifeEventResult {
    if (!input || typeof input !== "object") {
        throw new Error("Не переданы данные обработки жизненного события.");
    }

    if (input.event.status === "retracted") {
        throw new Error(`Отозванное событие "${input.event.id}" нельзя обрабатывать для изменения психологических особенностей.`);
    }

    const event = createLifeEvent(input.event);
    if (processedEventIds.has(event.id)) {
        return {
            eventId: event.id,
            alreadyProcessed: true,
            participants: [],
            records: [],
        };
    }

    if (!Array.isArray(input.participants)) {
        throw new Error("Список участников обработки должен быть массивом.");
    }

    const seenCharacterIds = new Set<string>();
    const processedParticipants: ProcessedPersonalityFeatureParticipant[] = [];
    const records: PersonalityFeatureChangeRecord[] = [];

    for (const participant of input.participants) {
        if (!participant || typeof participant !== "object") {
            throw new Error("Переданы некорректные данные участника обработки.");
        }
        if (
            typeof participant.characterId !== "string" ||
            !participant.characterId.trim()
        ) {
            throw new Error("У участника обработки должен быть корректный ID.");
        }
        const characterId = participant.characterId.trim();

        if (!event.participantIds.includes(characterId)) {
            throw new Error(`Персонаж "${characterId}" не входит в участники события "${event.id}".`);
        }
        if (seenCharacterIds.has(characterId)) {
            throw new Error(`Участник "${characterId}" повторяется в запросе обработки.`);
        }
        seenCharacterIds.add(characterId);

        if (
            !participant.profile ||
            participant.profile.characterId !== characterId
        ) {
            throw new Error(`Профиль не соответствует участнику "${characterId}".`);
        }
        if (!Array.isArray(participant.rules)) {
            throw new Error(`Список правил участника "${characterId}" должен быть массивом.`);
        }

        let currentProfile = participant.profile;
        let changedCount = 0;
        const seenRuleIds = new Set<string>();

        for (const rawRule of participant.rules) {
            const rule = createPersonalityFeatureEventRule(rawRule);
            if (rule.eventType !== event.type) {
                throw new Error(
                    `Правило "${rule.id}" не соответствует типу события "${event.type}".`,
                );
            }
            if (seenRuleIds.has(rule.id)) {
                throw new Error(`Правило "${rule.id}" повторяется для участника "${characterId}".`);
            }
            seenRuleIds.add(rule.id);

            const application = applyPersonalityFeatureEventRule(
                currentProfile,
                rule,
                event.occurredAtMinute,
            );
            if (!application.changed) {
                continue;
            }

            const change = changeIndividualPersonalityFeature(currentProfile, {
                recordId: createHistoryRecordId(event.id, characterId, rule.id),
                featureId: rule.featureId,
                value: application.current,
                reason: `Жизненное событие "${event.type}": ${event.description}. Правило: ${rule.description}`,
                occurredAtMinute: event.occurredAtMinute,
            });

            currentProfile = change.profile;
            records.push(change.record);
            changedCount += 1;
        }

        processedParticipants.push({
            characterId,
            profile: currentProfile,
            changedCount,
        });
    }

    // До этой точки профили и хранилище истории не изменялись.
    addCharacterPersonalityFeatureHistoryRecords(records);
    processedEventIds.add(event.id);

    return {
        eventId: event.id,
        alreadyProcessed: false,
        participants: processedParticipants,
        records,
    };
}

/** Сбрасывает защиту от повторной обработки; используется тестами и сбросом мира. */
export function resetPersonalityFeatureEventProcessing(): void {
    processedEventIds.clear();
}
