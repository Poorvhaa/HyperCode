/** Plain text, or [English, Spanish]. */
export type Text = string | [en: string, es: string];

/** Text that reads the same in both languages is a plain string. Every figure and name is invented sample data. */
export type ServiceDemoConfig = { /** Window title. */ title: string } & (
  | { kind: 'chat'; name: Text; prompt: Text; answer: Text[]; action: Text; done: Text; doc?: boolean }
  | { kind: 'flow'; run: Text; nodes: Text[]; result: Text; note: Text }
  | { kind: 'hub'; core: Text; apps: Text[]; result: Text }
  | { kind: 'editor'; files: [string, string]; code: [string[], string[]]; run: Text; log: Text[]; rows?: Text[][] }
  | { kind: 'api'; endpoints: [method: string, path: string][]; json: string[]; hook: Text; sent: Text }
  | {
      kind: 'chart'; chart: 'rank' | 'bars' | 'line' | 'donut'; tabs: [Text, Text]; kpis: [label: Text, before: string, after: string][];
      labels: Text[]; before: number[]; after: number[]; tip: Text; action: Text; done: Text;
    }
  | { kind: 'table'; heading: Text; rows: [name: Text, detail: Text, status: Text][]; fields: [Text, Text][]; action: Text; working: Text; done: Text }
  | { kind: 'board'; columns: [Text, Text, Text]; cards: Text[]; done: Text }
  | { kind: 'access'; people: [name: Text, role: Text][]; rules: Text[]; save: Text; done: Text }
  | { kind: 'scan'; run: Text; checks: [label: Text, state: 'ok' | 'warn'][]; score: [number, number]; scoreLabel: Text; fix: Text; fixed: Text }
  | { kind: 'device'; os: 'ios' | 'android' | 'both'; code: string[]; run: Text; app: Text; items: Text[]; action: Text; done: Text }
  | { kind: 'site'; url: string; headline: Text; cta: Text; publish: Text; done: Text }
  | { kind: 'shop'; url: string; items: [name: Text, price: number][]; cart: Text; pay: Text; done: Text }
  | { kind: 'design'; system: boolean; layers: Text[]; button: Text; publish: Text; done: Text }
  | { kind: 'search'; query: Text; results: Text[]; own: Text; action: Text; done: Text }
);

export type DemoOf<K extends ServiceDemoConfig['kind']> = Extract<ServiceDemoConfig, { kind: K }>;
