import { Button, Flex, Stack, Text } from "@chakra-ui/react";
import type { ReactNode } from "react";

import { CATALOG_CARD_WIDTH_PX } from "@/src/shared/lib/exploration-layout/exploration-layout";

/**
 * A column of cards at the exploration panels' card width, so the cards
 * themselves have none. Panels still on `CatalogCard` wrap their own until
 * they migrate.
 */
export function PanelList({ children }: { children: ReactNode }) {
  return (
    <Stack
      gap="6px"
      w={`${CATALOG_CARD_WIDTH_PX}px`}
      maxW="100%"
      flexShrink={0}
    >
      {children}
    </Stack>
  );
}

/** The muted message a panel shows instead of an empty list. */
export function PanelEmpty({ children }: { children: ReactNode }) {
  return (
    <Text fontSize="sm" color="fg.muted" mt={4}>
      {children}
    </Text>
  );
}

/** A labelled group of rows ("My areas", "Places"); a landmark region. */
export function PanelSection({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <Stack as="section" aria-label={label} gap="6px" flexShrink={0}>
      <Text
        fontFamily="mono"
        fontSize="10px"
        lineHeight="16px"
        letterSpacing="0.03em"
        textTransform="uppercase"
        color="fg.muted"
      >
        {label}
      </Text>
      {children}
    </Stack>
  );
}

/** The single-select pill row a panel filters its list with. */
export function PanelPills<T extends string>({
  options,
  value,
  onChange,
}: {
  options: readonly { id: T; label: string }[];
  value: T;
  onChange: (id: T) => void;
}) {
  return (
    <Flex wrap="wrap" gap="6px" w="100%" flexShrink={0}>
      {options.map((option) => {
        const isActive = value === option.id;
        return (
          <Button
            key={option.id}
            aria-pressed={isActive}
            h="26px"
            minH="26px"
            py="0"
            px="10px"
            borderRadius="full"
            fontSize="12px"
            fontWeight="500"
            lineHeight="16px"
            flexShrink={0}
            whiteSpace="nowrap"
            bg={isActive ? "var(--gui-primary)" : "var(--gui-fill)"}
            color={isActive ? "var(--gui-on-primary, #fff)" : "var(--gui-fg)"}
            border="1px solid"
            borderColor={
              isActive ? "var(--gui-primary)" : "var(--gui-line-strong)"
            }
            _hover={{
              bg: isActive ? "var(--gui-primary-hover)" : "var(--gui-hover)",
            }}
            onClick={() => onChange(option.id)}
          >
            {option.label}
          </Button>
        );
      })}
    </Flex>
  );
}
