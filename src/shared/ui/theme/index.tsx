import {
  createSystem,
  defaultConfig,
  defineConfig,
  defineRecipe,
} from "@chakra-ui/react";
import globalCss from "@/src/shared/ui/theme/globalCss";

export const headingRecipe = defineRecipe({
  base: {
    color: "fg",
  },
});

const defaultColors = defaultConfig?.theme?.tokens?.colors ?? {};

export const config = defineConfig({
  globalCss,
  theme: {
    recipes: {
      heading: headingRecipe,
    },
    keyframes: {
      fillWidth: {
        from: { width: "0%" },
        to: { width: "100%" },
      },
      shimmer: {
        "0%": { backgroundPositionX: "100%" },
        "100%": { backgroundPositionX: "-100%" },
      },
      fadeSlideIn: {
        from: { opacity: 0, transform: "translateY(4px)" },
        to: { opacity: 1, transform: "translateY(0)" },
      },
      // A dashboard card being picked up: from flat in the grid to the lifted
      // transform the drag writes inline (the implicit "to").
      dragLift: {
        from: { transform: "none", boxShadow: "none" },
      },
      // Blink for the voice "listening" indicator dot.
      vpDotBlink: {
        "0%, 100%": { opacity: 1 },
        "50%": { opacity: 0.28 },
      },
      dynamicSlideLeft: {
        from: {
          transform: "translateX(var(--start-x))",
        },
        to: { transform: "translateX(var(--end-x))" },
      },
      dynamicSlideRight: {
        from: {
          transform: "translateX(var(--start-x))",
        },
        to: { transform: "translateX(var(--end-x))" },
      },
    },
    tokens: {
      fonts: {
        body: {
          value:
            "'Geist Variable', 'Geist', -apple-system, BlinkMacSystemFont, sans-serif",
        },
        mono: {
          value: "'Geist Mono Variable', 'Geist Mono', ui-monospace, monospace",
        },
        heading: {
          value:
            "'Geist Variable', 'Geist', -apple-system, BlinkMacSystemFont, sans-serif",
        },
      },
      colors: {
        primary: {
          25: { value: "#F2F6E1" },
          50: { value: "#E5EACD" },
          100: { value: "#E5EACD" },
          200: { value: "#D1E043" },
          300: { value: "#B2C248" },
          400: { value: "#9CA25A" },
          500: { value: "#788C15" },
          600: { value: "#5B6F00" },
          700: { value: "#434625" },
          800: { value: "#313225" },
          900: { value: "#242E05" },
          950: { value: "#1A2104" },
        },
        neutral: {
          50: { value: "#FFFFFF" },
          100: { value: "#F8F8FA" },
          200: { value: "#F0F0F2" },
          300: { value: "#E3E3E7" },
          400: { value: "#B8B8BF" },
          500: { value: "#626267" },
          600: { value: "#4D4D52" },
          700: { value: "#2F2F34" },
          800: { value: "#26262A" },
          900: { value: "#18181A" },
          950: { value: "#161618" },
        },
        secondary: {
          50: { value: "#fcfee7" },
          100: { value: "#F8F8D6" },
          200: { value: "#F0F4B4" },
          300: { value: "#E2ED7D" },
          400: { value: "#CAD470" },
          500: { value: "#9CA25A" },
          600: { value: "#7B8044" },
          700: { value: "#5B5F3A" },
          800: { value: "#42442C" },
          900: { value: "#323625" },
          950: { value: "#242e05" },
        },
        cyan: { ...defaultColors.cyan, 500: { value: "#01B9F3" } },
        indigo: { 500: { value: "#6F6FDF" } },
        purple: { ...defaultColors.purple, 500: { value: "#BA4AFF" } },
        pink: { ...defaultColors.pink, 500: { value: "#F26798" } },
        red: { ...defaultColors.red, 500: { value: "#FF452C" } },
        orange: { ...defaultColors.orange, 500: { value: "#FF9916" } },
        yellow: { ...defaultColors.yellow, 500: { value: "#FFD80B" } },
        green: { ...defaultColors.green, 500: { value: "#00A651" } },
        lime: {
          100: { value: "#F7FBD9" },
          400: { value: "#E3F37F" },
          700: { value: "#8E9954" },
        },
        mint: {
          50: { value: "#e2fff8" },
          100: { value: "#b6fde9" },
          200: { value: "#89fadc" },
          300: { value: "#5cf2cf" },
          400: { value: "#35eac2" },
          500: { value: "#00DCA7" },
          600: { value: "#00b086" },
          700: { value: "#008465" },
          800: { value: "#005a45" },
          900: { value: "#003126" },
          950: { value: "#001a14" },
        },
        berenjena: {
          50: { value: "#fbe9f7" },
          100: { value: "#efcde5" },
          200: { value: "#e2b2d2" },
          300: { value: "#d596bf" },
          400: { value: "#c57aac" },
          500: { value: "#895277" },
          600: { value: "#9b6488" },
          700: { value: "#734563" },
          800: { value: "#4e2f44" },
          900: { value: "#2a1a25" },
          950: { value: "#170e14" },
        },
      },
      animations: {
        fillWidth: { value: "fillWidth 10s linear infinite" },
        shimmer: { value: "shimmer 1.5s infinite" },
      },
      gradients: {
        LCLGradientLight: {
          value:
            "linear-gradient(107deg, #CCE2FF 5.2%, #E0F1FA 14.44%, #F8FCE4 69.9%)",
        },
      },
    },
    semanticTokens: {
      colors: {
        bg: {
          DEFAULT: {
            value: { _light: "{colors.white}", _dark: "{colors.black}" },
          },
          subtle: {
            value: {
              _light: "{colors.neutral.200}",
              _dark: "{colors.neutral.950}",
            },
          },
          muted: {
            value: {
              _light: "{colors.neutral.300}",
              _dark: "{colors.neutral.900}",
            },
          },
          emphasized: {
            value: {
              _light: "{colors.neutral.400}",
              _dark: "{colors.neutral.800}",
            },
          },
          inverted: {
            value: { _light: "{colors.black}", _dark: "{colors.white}" },
          },
          panel: {
            value: { _light: "{colors.white}", _dark: "{colors.neutral.950}" },
          },
          error: {
            value: { _light: "{colors.red.50}", _dark: "{colors.red.950}" },
          },
          warning: {
            value: {
              _light: "{colors.orange.50}",
              _dark: "{colors.orange.950}",
            },
          },
          success: {
            value: { _light: "{colors.green.50}", _dark: "{colors.green.950}" },
          },
          info: {
            value: { _light: "{colors.blue.50}", _dark: "{colors.blue.950}" },
          },
        },
        fg: {
          DEFAULT: {
            value: {
              _light: "{colors.neutral.800}",
              _dark: "{colors.neutral.50}",
            },
          },
          muted: {
            value: {
              _light: "{colors.neutral.600}",
              _dark: "{colors.neutral.400}",
            },
          },
          subtle: {
            value: {
              _light: "{colors.neutral.400}",
              _dark: "{colors.neutral.500}",
            },
          },
          inverted: {
            value: {
              _light: "{colors.neutral.50}",
              _dark: "{colors.neutral.900}",
            },
          },
          error: {
            value: { _light: "#B91C1C", _dark: "#FB9894" },
          },
          warning: {
            value: {
              _light: "#8A5300",
              _dark: "#FCAA2B",
            },
          },
          success: {
            value: {
              _light: "#0F6E35",
              _dark: "#4ADE80",
            },
          },
          info: {
            value: {
              _light: "#0054D6",
              _dark: "#9EC3FF",
            },
          },
          link: {
            value: { _light: "#788C15", _dark: "#B2C248" },
          },
        },
        // The colour of the unread / needs-attention dots (What's new, an
        // incomplete profile), so they read as the same signal.
        notification: {
          value: { _light: "#2495E0", _dark: "#2495E0" },
        },
        border: {
          DEFAULT: {
            value: {
              _light: "{colors.neutral.200}",
              _dark: "{colors.neutral.800}",
            },
          },
          muted: {
            value: {
              _light: "{colors.neutral.100}",
              _dark: "{colors.neutral.900}",
            },
          },
          subtle: {
            value: {
              _light: "{colors.neutral.50}",
              _dark: "{colors.neutral.950}",
            },
          },
          emphasized: {
            value: {
              _light: "{colors.neutral.300}",
              _dark: "{colors.neutral.700}",
            },
          },
          inverted: {
            value: {
              _light: "{colors.neutral.800}",
              _dark: "{colors.neutral.200}",
            },
          },
          error: {
            value: { _light: "{colors.red.500}", _dark: "{colors.red.400}" },
          },
          warning: {
            value: {
              _light: "{colors.orange.500}",
              _dark: "{colors.orange.400}",
            },
          },
          success: {
            value: {
              _light: "{colors.green.500}",
              _dark: "{colors.green.400}",
            },
          },
          info: {
            value: { _light: "{colors.blue.500}", _dark: "{colors.blue.400}" },
          },
        },
        primary: {
          contrast: {
            value: {
              _light: "#FFFFFF",
              _dark: "#FFFFFF",
            },
          },
          fg: {
            value: {
              _light: "#788C15",
              _dark: "#B2C248",
            },
          },
          subtle: {
            value: {
              _light: "rgb(120 140 21 / 0.12)",
              _dark: "rgb(120 140 21 / 0.22)",
            },
          },
          muted: {
            value: {
              _light: "{colors.primary.200}",
              _dark: "{colors.primary.800}",
            },
          },
          emphasized: {
            value: {
              _light: "{colors.primary.300}",
              _dark: "{colors.primary.700}",
            },
          },
          solid: {
            value: {
              _light: "#788C15",
              _dark: "#788C15",
            },
          },
          focusRing: {
            value: {
              _light: "#4D4D52",
              _dark: "#B8B8BF",
            },
          },
        },
        secondary: {
          contrast: {
            value: {
              _light: "{colors.secondary.50}",
              _dark: "{colors.secondary.50}",
            },
          },
          fg: {
            value: {
              _light: "{colors.secondary.800}",
              _dark: "{colors.secondary.300}",
            },
          },
          subtle: {
            value: {
              _light: "{colors.secondary.100}",
              _dark: "{colors.secondary.900}",
            },
          },
          muted: {
            value: {
              _light: "{colors.secondary.200}",
              _dark: "{colors.secondary.800}",
            },
          },
          emphasized: {
            value: {
              _light: "{colors.secondary.300}",
              _dark: "{colors.secondary.700}",
            },
          },
          solid: {
            value: {
              _light: "{colors.secondary.400}",
              _dark: "{colors.secondary.400}",
            },
          },
          focusRing: {
            value: {
              _light: "{colors.secondary.500}",
              _dark: "{colors.secondary.500}",
            },
          },
        },
      },
    },
  },
});

export default createSystem(defaultConfig, config);
