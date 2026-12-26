/// <reference types="vite/client" />

declare module "virtual:study-data" {
  const data: import("./content/parse").StudyData;
  export default data;
}

declare module "virtual:papers-meta" {
  const meta: { total: number; perDomain: Record<string, number> };
  export default meta;
}
