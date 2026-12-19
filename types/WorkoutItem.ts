export type WorkoutItemSlot = "prep" | "core_activation" | "fc_block" | "tennis_movement" | "individual" | "accessory" | "finisher" | "cooldown" | "strength" | "athletic" | "cardio" | "finish";

export type WorkoutItem = {
  id: string;
  slot: WorkoutItemSlot;
  name: string;
  dose: string;
  equipment?: string;
  description?: string;
  hint?: string;
  howTo?: string;
  howToImage?: string;
  fcBlock?: number;
  fcPosition?: 1 | 2 | 3 | 4;
  restAfter?: number;
  hpOnly?: boolean;
  kneeFlag?: boolean;
  finisherRounds?: number;
  suggestedLoad?: string;
  group?: string;
  optional?: boolean;
};

export type WorkoutData = {
  day: string;
  items: WorkoutItem[];
};
