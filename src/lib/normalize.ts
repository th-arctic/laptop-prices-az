export interface ParsedSpecs {
  processor?: string;
  ram?: string;
  storage?: string;
  screen?: string;
  graphics?: string;
  os?: string;
}

const BRANDS = [
  "Apple", "Asus", "Acer", "HP", "Lenovo", "Dell", "MSI", "Samsung",
  "Microsoft", "Razer", "Huawei", "Honor", "Toshiba", "LG", "Xiaomi",
];

export function extractBrand(name: string): string {
  const upper = name.toUpperCase();
  for (const brand of BRANDS) {
    if (upper.includes(brand.toUpperCase())) {
      return brand;
    }
  }
  return "Other";
}

export function normalizeModel(rawName: string): string {
  let model = rawName
    .replace(/\d+[.,]\d+[.,]\d+[.,]\d+/g, " ")
    .replace(/\d+\s*GB/gi, " ")
    .replace(/\d+\s*TB/gi, " ")
    .replace(/\d+"/gi, " ")
    .replace(/\d+\s*Hz/gi, " ")
    .replace(/\d+[.,]\d+\s*GHz/gi, " ")
    .replace(/\s+/g, " ")
    .trim();

  for (const brand of BRANDS) {
    model = model.replace(new RegExp(`^${brand}\\s+`, "i"), "");
  }

  const keywords = [
    "noutbuk", "notbuk", "notebook", "laptop", "laptop", "ультрабук",
    "pro", "air", "max", "plus", "ultra", "essential", "gaming", "omnibus",
    "thinkpad", "ideapad", "zenbook", "vivobook", "rog", "tuf", "predator",
    "nitro", "omen", "victus", "legion", "yoga", "envy", "spectre",
    "latitude", "inspiron", "vostro", "xps", "alienware", "swift", "spin",
    " nitro", "macbook", "surface", "gram", " mi ", " redmibook",
  ];
  for (const kw of keywords) {
    model = model.replace(new RegExp(`\\b${kw}\\b`, "gi"), " ");
  }

  model = model.replace(/\s+/g, " ").trim();
  if (model.length < 3) model = rawName.substring(0, 60);

  return model;
}

export function parseSpecs(text: string): ParsedSpecs {
  const specs: ParsedSpecs = {};

  const ramMatch = text.match(/(\d+)\s*GB\s*(DDR\d+|RAM|LPDDR\d+)/i);
  if (ramMatch) specs.ram = ramMatch[0];

  const storageMatch = text.match(/(\d+\s*GB|\d+\s*TB)\s*(SSD|NVMe|HDD|eMMC)/i);
  if (storageMatch) {
    specs.storage = storageMatch[0];
  } else {
    const ssdMatch = text.match(/(\d+\s*(GB|TB))\s*(SSD|NVMe|HDD)/i);
    if (ssdMatch) specs.storage = ssdMatch[0];
  }

  const screenMatch = text.match(/(\d+[\",'']|\d+\.\d+["\''])\s*(FHD|HD|UHD|IPS|LCD|Retina|OLED)?/i);
  if (screenMatch) specs.screen = screenMatch[0];

  const procMatch = text.match(
    /(Intel\s+Core\s+[iI]\d+[- ]?\d*[A-Z]*|AMD\s+Ryzen\s*(AI\s+)?[\dA-Z]+|Apple\s+M\d+|骁龙\s*\d+)/i
  );
  if (procMatch) specs.processor = procMatch[0];

  const gpuMatch = text.match(
    /(NVIDIA\s+GeForce\s+RTX\s*\d+|AMD\s+Radeon\s+RX\s*\d+|Intel\s+Arc\s*[A-Z]?\d+|Apple\s+M\d+\s*GPU)/i
  );
  if (gpuMatch) specs.graphics = gpuMatch[0];

  const osMatch = text.match(/(Windows\s*\d+|macOS|DOS|FreeDOS|Linux|Ubuntu)/i);
  if (osMatch) specs.os = osMatch[0];

  return specs;
}

export function validateSpecs(specs: ParsedSpecs): boolean {
  if (!specs.ram && !specs.storage && !specs.processor) return false;
  if (specs.ram) {
    const ramVal = parseInt(specs.ram.match(/\d+/)?.[0] ?? "0");
    if (ramVal < 2 || ramVal > 256) return false;
  }
  if (specs.storage) {
    const storVal = parseFloat(specs.storage.match(/\d+\.?\d*/)?.[0] ?? "0");
    if (storVal < 8 || storVal > 100) return false;
  }
  return true;
}