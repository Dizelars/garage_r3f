import type { ComponentProps, ReactElement } from "react";
import { MoveableItem } from "components/helpers/MoveableItem";
import { VideoScreen } from "./VideoScreen";

export function VideoScreenDebug({
  position,
  rotation,
  ...props
}: ComponentProps<typeof VideoScreen>): ReactElement {
  return (
    <MoveableItem path="Гараж.Видеоэкран" position={position} rotation={rotation}>
      <VideoScreen position={undefined} rotation={undefined} {...props} />
    </MoveableItem>
  );
}
