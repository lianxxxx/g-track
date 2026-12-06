"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { getProfile, updateProfileSettings } from "@/db/queries/profile";
import { getSession } from "@/lib/auth";

export type SettingsState = { status: "idle" | "saved" | "error"; message?: string };

const settingsSchema = z.object({
  // Unchecked checkboxes are simply missing from the form data.
  isPublic: z.literal("on").optional(),
  // Empty clears the goal.
  weeklyGoal: z.union([
    z.literal(""),
    z.coerce.number().int().min(1).max(1000),
  ]),
});

export async function saveSettings(
  _previous: SettingsState,
  formData: FormData,
): Promise<SettingsState> {
  const session = await getSession();
  if (!session) return { status: "error", message: "You got signed out. Sign in and try again." };

  const parsed = settingsSchema.safeParse({
    isPublic: formData.get("isPublic") ?? undefined,
    weeklyGoal: String(formData.get("weeklyGoal") ?? "").trim(),
  });
  if (!parsed.success) {
    return { status: "error", message: "The weekly goal has to be a whole number from 1 to 1000." };
  }

  // The row only exists after the first sync.
  if (!(await getProfile(session.user.id))) {
    return { status: "error", message: "Sync your activity once first." };
  }

  const { isPublic, weeklyGoal } = parsed.data;
  await updateProfileSettings(session.user.id, {
    isPublic: isPublic === "on",
    weeklyGoal: weeklyGoal === "" ? null : weeklyGoal,
  });

  revalidatePath("/dashboard", "layout");
  return { status: "saved", message: "Saved." };
}
