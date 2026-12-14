import type { ComponentProps, ReactElement } from "react";
import { MoveableItem } from "components/helpers/MoveableItem";
import { PromoFrame } from "./PromoFrame";

export function PromoFrameDebug({
  position,
  rotation,
  interactive = true,
  ...props
}: ComponentProps<typeof PromoFrame>): ReactElement {
  return (
    <MoveableItem path={`Постеры.${props.projectId}`} position={position} rotation={rotation}>
      {(editing) => <PromoFrame {...props} interactive={interactive && !editing} />}
    </MoveableItem>
  );
}
