import { useLayoutEffect, useMemo, type ReactElement } from "react";
import { Center, useGLTF } from "@react-three/drei";
import { Mesh } from "three";
import { patchEnvProjection } from "shared/scene/environment/envProjection";

export function ToolModel({ url }: { url: string }): ReactElement {
  const gltf = useGLTF(url);
  const root = useMemo(() => {
    const clone = gltf.scene.clone(true);
    clone.traverse((child) => {
      if (!(child instanceof Mesh)) {
        return;
      }
      child.castShadow = false;
      child.receiveShadow = false;
    });
    return clone;
  }, [gltf.scene]);

  useLayoutEffect(() => {
    patchEnvProjection(root);
  }, [root]);

  return (
    // bottom — низ модели на y=0 группы, удобно ставить на бетон.
    <Center bottom>
      <primitive object={root} />
    </Center>
  );
}
