import { Cloud, Clouds } from "@react-three/drei";
import { MoveableItem } from "components/helpers/MoveableItem";
import { MeshBasicMaterial, type Vector3Tuple } from "three";

const mistTexture = "media/images/scene/ground-mist.png";

// Открытый пол перед дальней стеной с логотипом (+Z).
// bounds — полуразмеры относительно центра.
const mistPosition: Vector3Tuple = [0.15, 0.32, 10.1];
const mistBounds: Vector3Tuple = [2.15, 0.18, 5.2];
const mistSegments = 48;

function MistVolume() {
  return (
    <Clouds
      material={MeshBasicMaterial}
      texture={mistTexture}
      limit={mistSegments}
      frustumCulled={false}
    >
      <Cloud
        seed={2}
        segments={mistSegments}
        bounds={mistBounds}
        volume={1.7}
        smallestVolume={0.45}
        concentrate="inside"
        growth={0.04}
        speed={0.03}
        opacity={0.06}
        fade={4}
        color="#d5e0da"
      />
    </Clouds>
  );
}

export function GroundMist() {
  if (import.meta.env.DEV) {
    return (
      <MoveableItem path="Гараж.Туман" position={mistPosition}>
        <MistVolume />
      </MoveableItem>
    );
  }

  return (
    <group position={mistPosition}>
      <MistVolume />
    </group>
  );
}
