# SOW Generator - Design Ideas

## Design Philosophy Options

<response>
<idea>
**Design Movement**: Corporate Modernism meets Swiss Grid System

**Core Principles**:
- Structured asymmetry: left sidebar for navigation/steps, right panel for form content
- Document fidelity: the preview pane mirrors the actual SOW output in real time
- Precision and trust: every element communicates reliability and professionalism
- Reducing cognitive load: progressive disclosure via multi-step wizard

**Color Philosophy**:
- Primary: Deep Navy #1B3A6B (from Improving brand) - authority and trust
- Accent: Teal #00B0C8 (from Improving brand) - progress and clarity
- Background: Off-white #F8F9FC - clean, document-like
- Surface: Pure white #FFFFFF for form cards
- Text: Charcoal #1A1A2E for body, Navy for headings

**Layout Paradigm**:
- Split-panel layout: 40% left (step navigator + form) / 60% right (live SOW preview)
- Step-based wizard with numbered sidebar navigation
- Preview panel updates in real time as user fills the form

**Signature Elements**:
- Teal progress bar along the top matching the Improving brand wave
- Step indicators with navy circles and teal active state
- Document preview with authentic SOW styling (logo, wave footer, etc.)

**Interaction Philosophy**:
- Each section of the SOW is a distinct step - never overwhelming the user
- Inline validation with subtle teal underline on focus
- "Generate SOW" button triggers a smooth transition to full preview

**Animation**:
- Step transitions: slide-in from right (200ms ease-out)
- Form field focus: teal border glow (150ms)
- Preview updates: fade-in (100ms) on content change
- Generate button: scale(0.97) on press, then expand to full preview

**Typography System**:
- Headings: Playfair Display (serif, authoritative) for app headings
- Body/Form: Inter (clean, readable) for form labels and inputs
- Document preview: Calibri-equivalent (Georgia fallback) to match SOW styling
</idea>
<probability>0.08</probability>
</response>

<response>
<idea>
**Design Movement**: Brutalist Clarity - Raw Grid Efficiency

**Core Principles**:
- No decorative elements, pure function
- Heavy typographic hierarchy with stark contrast
- Monochromatic with single accent
- Dense information display, no wasted space

**Color Philosophy**:
- Near-black #0D0D0D background for the app shell
- White #FFFFFF for form cards
- Single accent: Electric Teal #00E5FF
- Warning: Amber #F59E0B

**Layout Paradigm**:
- Full-width stacked sections, no sidebar
- Accordion-style sections that expand/collapse
- Bold section numbers as large typographic elements (8rem, semi-transparent)

**Signature Elements**:
- Giant section numbers as background watermarks
- Thick 4px teal left border on active sections
- Monospace font for all numeric inputs

**Interaction Philosophy**:
- Keyboard-first navigation
- Sections auto-advance on completion
- No animations except essential state changes

**Animation**:
- Minimal: only opacity transitions (150ms)
- Section expand: height animation (200ms ease-out)

**Typography System**:
- Display: Space Grotesk Bold
- Body: Space Mono for inputs, Inter for labels
</idea>
<probability>0.04</probability>
</response>

<response>
<idea>
**Design Movement**: Elevated Enterprise - Glassmorphism + Depth

**Core Principles**:
- Layered depth: frosted glass cards floating above gradient background
- Warm professionalism: navy-to-teal gradient as the signature visual
- Tactile form elements: inputs with subtle inset shadows
- Document as artifact: the generated SOW feels like a premium printed document

**Color Philosophy**:
- Background: Deep navy gradient #0F2447 to #1B3A6B
- Glass cards: rgba(255,255,255,0.08) with backdrop-blur
- Accent: Teal #00B0C8 for CTAs and active states
- Form surface: rgba(255,255,255,0.95) for readability
- Text on dark: white/light gray; text on light: charcoal

**Layout Paradigm**:
- Full-height left panel (dark, glass nav) + right content area (light form)
- Floating card design for each form section
- Sticky preview panel that scrolls independently

**Signature Elements**:
- Animated gradient mesh background (slow, subtle)
- Glass sidebar with blurred nav items
- Teal glowing "Generate" CTA button

**Interaction Philosophy**:
- Hover states reveal depth (card lifts with shadow)
- Progress tracked via glowing teal sidebar indicators
- Preview panel has paper texture overlay

**Animation**:
- Background: slow gradient shift (8s loop)
- Cards: lift on hover (translateY -2px, shadow increase, 200ms)
- Page transitions: fade + slide (250ms)

**Typography System**:
- Display: DM Serif Display for section headings
- UI: DM Sans for all form elements and labels
</idea>
<probability>0.07</probability>
</response>

## Selected Design: Option 1 - Corporate Modernism meets Swiss Grid

The split-panel layout with live preview best serves the user's workflow: fill in the form on the left, see the SOW document take shape on the right in real time. The Improving brand colors (Navy + Teal) are used throughout, creating direct visual continuity between the app and the generated document.
