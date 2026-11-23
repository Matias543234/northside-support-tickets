"use client";

import { useRef } from "react";
import { useServerInsertedHTML } from "next/navigation";
import { ColorSchemeScript } from "@mantine/core";

export default function MantineColorSchemeScript() {
  const inserted = useRef(false);

  useServerInsertedHTML(() => {
    if (inserted.current) {
      return null;
    }

    inserted.current = true;

    return <ColorSchemeScript defaultColorScheme="auto" />;
  });

  return null;
}