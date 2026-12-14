import { useMemo, type ReactElement } from "react";
import { useVideoTexture } from "@react-three/drei";
import type { Vector3Tuple } from "three";

const defaultSrc = "media/video/main_desctop.mp4";
const defaultSize = { width: 2.2, height: 1.24 };
const bezel = 0.045;
const depth = 0.04;
const screenLift = 0.001;

export function VideoScreen({
  src = defaultSrc,
  width = defaultSize.width,
  height = defaultSize.height,
  position,
  rotation,
}: {
  src?: string;
  width?: number;
  height?: number;
  position?: Vector3Tuple;
  rotation?: Vector3Tuple;
}): ReactElement {
  const texture = useVideoTexture(src, {
    unsuspend: "loadeddata",
    muted: true,
    loop: true,
    start: true,
    playsInline: true,
  });
  const chassis = useMemo(
    () => ({ width: width + bezel * 2, height: height + bezel * 2, depth }),
    [width, height],
  );

  return (
    <group position={position} rotation={rotation}>
      <mesh>
        <boxGeometry args={[chassis.width, chassis.height, chassis.depth]} />
        <meshStandardMaterial color="#121212" metalness={0.55} roughness={0.35} />
      </mesh>
      <mesh position={[0, 0, chassis.depth / 2 + screenLift]}>
        <planeGeometry args={[width, height]} />
        <meshBasicMaterial map={texture} toneMapped={false} />
      </mesh>
    </group>
  );
}
