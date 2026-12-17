import { RateLimiter } from "../protocols/rate-limiter.js";
import { acpBridge } from "../protocols/cli-discovery.js";
import { CrewDeskDatabase } from "../storage/database.js";
import { seedDatabaseIfEmpty } from "../storage/seed.js";
import { AutomationEngine } from "../agents/automations.js";
import { Brain } from "../agents/brain.js";
import { BotComputerManager } from "../computer/bot-computer.js";
import { DocumentStore } from "../agents/documents.js";
import { MeetingAndVoiceEngine } from "../meetings/meetings.js";
import { BotOrchestrator } from "../agents/orchestrator.js";
import { PermissionBroker } from "../agents/permissions.js";
import { ProactiveEngine } from "../agents/proactive.js";
import { RoutineScheduler } from "../agents/scheduler.js";
import { StandupEngine } from "../meetings/standup.js";
import { TtsManager } from "../meetings/tts.js";
import { VoiceDirectory } from "../meetings/voices.js";
import { EventBus } from "./event-bus.js";

export interface AppContainer {
  dataDir: string;
  eventBus: EventBus;
  emitEvent: (event: string, payload: unknown) => void;
  db: CrewDeskDatabase;
  rateLimiter: RateLimiter;
  computer: BotComputerManager;
  permissions: PermissionBroker;
  orchestrator: BotOrchestrator;
  automationEngine: AutomationEngine;
  scheduler: RoutineScheduler;
  proactiveEngine: ProactiveEngine;
  meetingEngine: MeetingAndVoiceEngine;
  brain: Brain;
  docs: DocumentStore;
  tts: TtsManager;
  voices: VoiceDirectory;
  standup: StandupEngine;
  shutdown: () => Promise<void>;
}

/**
 * Dependency-injection container for all CrewDesk backend services and engines.
 * Centralizing service wiring here keeps server/main.ts minimal and makes it
 * straightforward to register new engines or swap implementations.
 */
export function createAppContainer(dataDir: string): AppContainer {
  const eventBus = new EventBus();
  const emitEvent = (event: string, payload: unknown) => eventBus.emit(event, payload);

  const db = new CrewDeskDatabase(dataDir);
  seedDatabaseIfEmpty(db);

  const rateLimiter = new RateLimiter();
  const computer = new BotComputerManager(emitEvent);
  const permissions = new PermissionBroker(db, emitEvent);
  const orchestrator = new BotOrchestrator(db, computer, emitEvent, rateLimiter, permissions);

  const automationEngine = new AutomationEngine(db, orchestrator, emitEvent);
  const scheduler = new RoutineScheduler(db, orchestrator, emitEvent);
  scheduler.setAutomationEngine(automationEngine);
  scheduler.start();

  const proactiveEngine = new ProactiveEngine(db, orchestrator, emitEvent);
  proactiveEngine.start();

  const meetingEngine = new MeetingAndVoiceEngine(db, computer, orchestrator, emitEvent);
  meetingEngine.start();

  const brain = new Brain(db);
  orchestrator.setBrain(brain);
  const docs = new DocumentStore(db, brain);
  const tts = new TtsManager(dataDir);
  const voices = new VoiceDirectory(db);
  const standup = new StandupEngine(db, brain, tts, voices, emitEvent);
  standup.start();

  if (process.env.CREWDESK_TTS_AUTOSTART !== "0") {
    void tts.start().catch((e) => console.warn("[tts] not started:", e instanceof Error ? e.message : e));
  }

  const shutdown = async () => {
    scheduler.stop();
    proactiveEngine.stop();
    meetingEngine.stop();
    standup.stop();
    tts.stop();
    acpBridge.closeAll();
    permissions.cancelAll();
    await computer.closeAll();
    eventBus.closeAll();
    db.db.close();
  };

  return {
    dataDir,
    eventBus,
    emitEvent,
    db,
    rateLimiter,
    computer,
    permissions,
    orchestrator,
    automationEngine,
    scheduler,
    proactiveEngine,
    meetingEngine,
    brain,
    docs,
    tts,
    voices,
    standup,
    shutdown,
  };
}
