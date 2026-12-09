import type { ISheet } from "@theatre/core";
import { sheetName } from "../camera/theatreCamera";
import { garageProjectState, getLastKeyframePosition } from "../theatre/projectState";

export type IntroPhase = "waiting" | "playing" | "done";

const introEnd = getLastKeyframePosition(garageProjectState, sheetName);

export async function playIntro(sheet: ISheet): Promise<void> {
  await sheet.project.ready;
  sheet.sequence.position = 0;
  if (introEnd <= 0) {
    return;
  }
  await sheet.sequence.play({ range: [0, introEnd] });
}
