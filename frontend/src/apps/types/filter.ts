export type FilterItem = {
    id: string;        // column (e.g. "name", "email")
    operator: string;  // e.g. "contains", "equals"
    value: string;     // filter value
  };