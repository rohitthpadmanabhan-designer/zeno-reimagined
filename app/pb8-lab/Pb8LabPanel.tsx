import { useState, type ReactNode } from "react";
import { Box, Flex, Grid, Heading, Text } from "@chakra-ui/react";

import { HxBadge } from "@/src/shared/ui/hx/HxBadge";
import { HxButton } from "@/src/shared/ui/hx/HxButton";
import { HxDivider } from "@/src/shared/ui/hx/HxDivider";
import { HxIcon } from "@/src/shared/ui/hx/HxIcon";
import { HxIconButton } from "@/src/shared/ui/hx/HxIconButton";
import { HxTextInput } from "@/src/shared/ui/hx/HxTextInput";
import { HxToken } from "@/src/shared/ui/hx/HxToken";
import { HxToggleButton } from "@/src/shared/ui/hx/HxToggleButton";

import "@/src/shared/ui/hx/pb8-app.css";
import "@/app/components/felt/felt-topbar.css";

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Box as="section" mb={10}>
      <Heading size="sm" mb={1} fontFamily="body" fontWeight="600">
        {title}
      </Heading>
      <Text fontSize="sm" color="var(--muted-foreground)" mb={4}>
        Paper Pb8 · Horizon / Components
      </Text>
      <Flex gap={3} wrap="wrap" align="center">
        {children}
      </Flex>
    </Box>
  );
}

/** Dev-only gallery for Pb8 `hx-*` primitives (does not replace /app chrome). */
export function Pb8LabPanel() {
  const [query, setQuery] = useState("");
  const [layersOn, setLayersOn] = useState(true);

  return (
    <Box
      maxW="960px"
      mx="auto"
      px={{ base: 4, md: 8 }}
      py={10}
      bg="var(--gui-canvas)"
      minH="100dvh"
      color="var(--gui-fg)"
    >
      <Box mb={8}>
        <Text
          fontSize="xs"
          fontWeight="600"
          letterSpacing="0.06em"
          textTransform="uppercase"
          color="var(--gui-muted)"
        >
          Horizon GNW
        </Text>
        <Heading size="lg" mt={1} fontFamily="body" letterSpacing="-0.02em">
          Pb8 component lab
        </Heading>
        <Text mt={2} fontSize="sm" color="var(--gui-muted)" maxW="48rem">
          This route shows <strong>Pb8 primitives</strong> on Paper Oats tokens
          (<code>--primary: #5B6F00</code>, 6px radius, 28/34/40px sizes). The
          GNW <code>/app</code> top bar now uses the same buttons, tabs, and
          tokens. Chat and composer stay on felt <code>ax-*</code> craft.
        </Text>
      </Box>

      <Flex
        as="header"
        mb={10}
        align="center"
        justify="space-between"
        gap={3}
        h="48px"
        px={3}
        bg="var(--card)"
        border="1px solid var(--border)"
        borderRadius="8px"
        overflow="hidden"
      >
        <Flex align="center" gap="4px" minW={0}>
          <span className="ax-topbar-wordmark">Horizon</span>
          <HxDivider orientation="vertical" />
          <nav className="hx-nav" aria-label="Primary preview">
            <span className="hx-nav-item is-active">
              <HxIcon name="map" size={14} />
              Map
            </span>
            <span className="hx-nav-item">
              <HxIcon name="chart" size={14} />
              Dashboards
            </span>
            <span className="hx-nav-item">
              <HxIcon name="file-text" size={14} />
              Docs
            </span>
          </nav>
          <HxDivider orientation="vertical" />
          <HxButton variant="secondary" size="sm" startIcon="plus">
            New Project
          </HxButton>
        </Flex>
        <Flex align="center" gap="4px" flexShrink={0}>
          <HxButton variant="primary" size="sm">
            Share
          </HxButton>
          <HxIconButton
            variant="ghost"
            size="sm"
            icon="sun"
            aria-label="Theme"
          />
        </Flex>
      </Flex>

      <Section title="Buttons">
        <HxButton variant="primary" startIcon="plus">
          Primary
        </HxButton>
        <HxButton variant="secondary">Secondary</HxButton>
        <HxButton variant="ghost">Ghost</HxButton>
        <HxButton variant="destructive">Destructive</HxButton>
        <HxButton variant="primary" size="sm">
          Small
        </HxButton>
        <HxButton variant="primary" size="lg" endIcon="arrow-right">
          Large
        </HxButton>
      </Section>

      <Section title="Icon buttons">
        <HxIconButton icon="layers" variant="ghost" aria-label="Layers" />
        <HxIconButton icon="search" variant="secondary" aria-label="Search" />
        <HxIconButton icon="plus" variant="primary" aria-label="Add" />
      </Section>

      <Section title="Toggle (toolbar pattern)">
        <HxToggleButton
          pressed={layersOn}
          icon="layers"
          onClick={() => setLayersOn((v) => !v)}
        >
          Layers
        </HxToggleButton>
        <HxToggleButton
          pressed={!layersOn}
          icon="map"
          iconOnly
          aria-label="Map"
          onClick={() => setLayersOn((v) => !v)}
        />
      </Section>

      <Grid templateColumns={{ base: "1fr", md: "1fr 1fr" }} gap={6} mb={10}>
        <Box>
          <Section title="Text input">
            <Box maxW="320px" width="100%">
              <HxTextInput
                label="Search region"
                placeholder="Pará, Brazil…"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                startIcon="search"
              />
            </Box>
          </Section>
        </Box>
        <Box>
          <Section title="Badges & tokens">
            <HxBadge variant="accent">Accent</HxBadge>
            <HxBadge variant="success" icon="check">
              Verified
            </HxBadge>
            <HxToken icon="pin" onRemove={() => setQuery("")}>
              {query || "Pará, Brazil"}
            </HxToken>
          </Section>
        </Box>
      </Grid>

      <Box mb={10}>
        <HxDivider label="Panel section" />
      </Box>

      <HxDivider orientation="vertical" />

      <Text mt={8} fontSize="xs" color="var(--gui-subtle)">
        Tokens: --primary → #5B6F00 (Paper Oats). Chat/composer still use{" "}
        <code>--gui-primary</code>.
      </Text>
    </Box>
  );
}
