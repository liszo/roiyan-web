// Types of the API's data, taken from the generated OpenAPI types (lib/api/schema.d.ts).
// Never edit schema.d.ts by hand — run `npm run api:types` after API changes.
import type { components } from "@/lib/api/schema";

type Schemas = components["schemas"];

/** Pillar codes from 04_GLOSSARY_AND_CODES.md. */
export type PillarCode = "GA" | "SY" | "AU" | "DS" | "PM" | "VB";

export type Pillar = Schemas["Pillar"];
export type Service = Schemas["Service"];
export type OutcomeUnit = Schemas["OutcomeUnit"];
export type Bundle = Schemas["Bundle"];
/** Popular service ("service family"): no price of its own; `from` is computed from members (D-101). */
export type FeaturedService = Schemas["FeaturedService"];
export type FeaturedServiceDetail = Schemas["FeaturedServiceDetail"];
/** Toman. `max: null` = "from min"; both null = priced after the diagnostic. */
export type Money = Schemas["Money"];

export type PlanView = Schemas["PlanView"];
export type PlanItem = Schemas["PlanItem"];
export type Totals = Schemas["Totals"];
export type Score = Schemas["Score"];
export type WizardAnswers = Schemas["WizardAnswers"];
export type WizardSession = Schemas["WizardSession"];
export type WizardConfig = Schemas["WizardConfig"];
export type BookingSlots = Schemas["BookingSlots"];

/** Every API error: `message` is Persian and can be shown as-is (CLAUDE.md rule 10). */
export type ApiError = { statusCode: number; code: string; message: string; retryAfterSeconds?: number };
