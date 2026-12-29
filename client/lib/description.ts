export type Spec = { label: string; values: string[] };

// Staff often paste specifications from a table, which arrive as "Label<tab>Value"
// lines. Those become spec rows; every other line is a normal paragraph.
export const parseDescription = (description: string) => {
  const paragraphs: string[] = [];
  const specs: Spec[] = [];
  for (const line of description.split(/\r?\n/)) {
    const [label, ...rest] = line.split("\t").map((part) => part.trim());
    const value = rest.filter(Boolean).join(" ");
    if (label && value) specs.push({ label, values: value.split(" | ").map((v) => v.trim()).filter(Boolean) });
    else if (label || value) paragraphs.push(label || value);
  }
  return { paragraphs, specs };
};
