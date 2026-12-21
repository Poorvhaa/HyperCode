/**
 * HyperCode Reusable Live Software Demonstration Engine — Shared Types.
 * Every demonstration runs 100% locally with synthetic sample data (zero DB/API calls).
 */

export type DemoSceneMode = 'dashboard' | 'entry' | 'modal' | 'route' | 'report';

export type DemoAvailability = 'flagship' | 'concept';

export interface DemoKpi {
  label: string;
  value: string;
  trend?: string;
}

export interface DemoChecklistItem {
  label: string;
}

export interface DemoRouteNode {
  name: string;
  status: string;
  done?: boolean;
  active?: boolean;
}

export interface DemoScene {
  /** Index into config.modules (highlights corresponding sidebar tab). */
  moduleIdx: number;
  /** Index into config.workflow (highlights synchronized moving workflow step). */
  stepIdx: number;
  /** Distinct interactive UI layout rendered inside the laptop screen. */
  mode: DemoSceneMode;
  /** Header title inside the workspace canvas. */
  screenTitle: string;
  /** Optional status pill shown top-right of workspace. */
  pillLabel?: string;
  /** Dashboard / Report / Route mode fields */
  kpis?: DemoKpi[];
  chartTitle?: string;
  bars?: number[];
  tableCols?: string[];
  tableRows?: string[][];
  highlightRow?: number;
  /** Interactive Entry / Form / Barcode mode fields */
  field1Label?: string;
  field1Value?: string;
  field2Label?: string;
  field2Value?: string;
  dropdownItems?: string[];
  dropdownActive?: number;
  summaryTitle?: string;
  summaryRows?: [string, string][];
  ctaLabel?: string;
  /** Modal / Dialog / QC Checklist / Payment confirmation mode fields */
  modalTitle?: string;
  modalBadge?: string;
  modalChecklist?: DemoChecklistItem[];
  modalPrimary?: string;
  /** Simulated Route / Tracking mode fields */
  routeTitle?: string;
  routeNodes?: DemoRouteNode[];
  /** Live notification toast displayed after action completes */
  toast?: string;
  /** Scene duration in ms (default ~6600ms; 4-5 scenes = ~26-34s loop) */
  durationMs?: number;
}

export interface SoftwareDemoConfig {
  id: string;
  pageUrl: string;
  industry: string;
  windowTitle: string;
  accent: string;
  accent2: string;
  accentGreen?: string;
  availability: DemoAvailability;
  /** Custom honest disclosure banner (defaults by availability). */
  notice?: string;
  /** Left-hand clickable software modules (5 items). */
  modules: string[];
  /** Synchronized business workflow labels (5-6 items). */
  workflow: string[];
  /** Multi-scene walkthrough sequence (4-5 distinct interactive screens). */
  scenes: DemoScene[];
}

export const DEFAULT_CONCEPT_NOTICE =
  'Interactive Software Concept — Customizable to Your Business Requirements · Synthetic Sample Data';

export const DEFAULT_FLAGSHIP_NOTICE =
  'Interactive Product Walkthrough · Fictional Sample Data Only (No Real Patient or Customer Records)';
