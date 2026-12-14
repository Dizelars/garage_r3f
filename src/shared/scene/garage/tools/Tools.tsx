import { Suspense, type ReactElement } from "react";
import { useGLTF } from "@react-three/drei";
import { MoveableItem } from "components/helpers/MoveableItem";
import { garageTools, type GarageToolPlace } from "./toolPlaces";
import { ToolModel } from "./ToolModel";

function GarageTool({ tool }: { tool: GarageToolPlace }): ReactElement {
  const model = <ToolModel url={tool.url} />;

  if (import.meta.env.DEV) {
    return (
      <MoveableItem
        path={`Гараж.Инструменты.${tool.label}`}
        position={tool.position}
        rotation={tool.rotation}
        scale={tool.scale}
      >
        {model}
      </MoveableItem>
    );
  }

  return (
    <group position={tool.position} rotation={tool.rotation} scale={tool.scale}>
      {model}
    </group>
  );
}

export function GarageTools(): ReactElement {
  return (
    <>
      {garageTools.map((tool) => (
        <Suspense key={tool.id} fallback={null}>
          <GarageTool tool={tool} />
        </Suspense>
      ))}
    </>
  );
}

garageTools.forEach((tool) => {
  useGLTF.preload(tool.url);
});
