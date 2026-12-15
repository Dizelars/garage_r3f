import { Suspense, type ReactElement } from "react";
import { useGLTF } from "@react-three/drei";
import { MoveableItem } from "components/helpers/MoveableItem";
import { garageTools, type GarageToolPlace } from "./toolPlaces";
import { ToolModel } from "./ToolModel";
import { WeldingMachine } from "./WeldingMachine";

function GarageToolModel({
  tool,
  interactive = true,
}: {
  tool: GarageToolPlace;
  interactive?: boolean;
}): ReactElement {
  if (tool.id === "welding_machine") {
    return <WeldingMachine interactive={interactive} />;
  }
  return <ToolModel url={tool.url} />;
}

function GarageTool({ tool }: { tool: GarageToolPlace }): ReactElement {
  if (import.meta.env.DEV) {
    return (
      <MoveableItem
        path={`Гараж.Инструменты.${tool.label}`}
        position={tool.position}
        rotation={tool.rotation}
        scale={tool.scale}
      >
        {(editing) => <GarageToolModel tool={tool} interactive={!editing} />}
      </MoveableItem>
    );
  }

  return (
    <group position={tool.position} rotation={tool.rotation} scale={tool.scale}>
      <GarageToolModel tool={tool} />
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
