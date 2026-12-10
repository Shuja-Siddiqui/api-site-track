import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "../..");
const apiRoot = path.join(root, "Api-Procure-Accounting");
const feRoot = path.join(root, "Procure-Accounting");

const asId = (value) => {
  const s = String(value ?? "").trim();
  if (!s || s === "0" || s === "null" || s === "undefined") return "";
  return s;
};
const sameId = (a, b) => {
  const left = asId(a);
  const right = asId(b);
  return Boolean(left) && left === right;
};

const uuid = "a1b2c3d4-e5f6-7890-abcd-ef1234567890";
const identityChecks = [
  ["asId uuid", asId(uuid) === uuid],
  ["Number() smashes uuid", Number.isNaN(Number(uuid)) || Number(uuid) === 0],
  ["sameId uuid", sameId(uuid, uuid)],
  ["map String keeps uuid", [uuid].map(String).filter(Boolean).includes(uuid)],
  ["map Number drops uuid", ![uuid].map(Number).filter(Boolean).length],
  ["sameId rejects empty", !sameId("", uuid)],
];

const failedIdentity = identityChecks.filter(([, ok]) => !ok);
if (failedIdentity.length) {
  console.error("IDENTITY FAIL", failedIdentity.map(([n]) => n));
  process.exit(1);
}
console.log("UUID identity smoke OK");

const read = (p) => fs.readFileSync(p, "utf8");
const svc = read(path.join(apiRoot, "src/site-ops/services/requestsService.ts"));
const route = read(path.join(apiRoot, "src/site-ops/routes/request.ts"));
const schema = read(path.join(apiRoot, "src/shared/site-ops-schema.ts"));
const migration = read(
  path.join(apiRoot, "migrations/20260308210000_material_request_reissue_parity.sql"),
);
const page = read(path.join(feRoot, "src/site-ops/pages/MaterialRequestPage.jsx"));
const step = read(
  path.join(feRoot, "src/site-ops/components/material/StepContent.jsx"),
);
const mapper = read(path.join(feRoot, "src/site-ops/utils/materialRequestMapper.js"));
const requestApi = read(path.join(feRoot, "src/site-ops/api/request.js"));

const contracts = [
  ["optional stageName", svc.includes("Optional workflow stage filter")],
  ["ISSUE status", svc.includes('"ISSUE"')],
  ["PURCHASER_REISSUE stage", svc.includes("PURCHASER_REISSUE")],
  ["RECEIVING_REISSUE approve", svc.includes("RECEIVING_REISSUE")],
  ["reReleasedQty write", svc.includes("data.reReleasedQty")],
  ["create transaction", svc.includes("db.transaction(async (tx)")],
  ["statusCounts response", svc.includes("statusCounts")],
  ["multer image upload", route.includes('upload.single("image")')],
  ["schema reissue cols", schema.includes("reReleasedQty")],
  ["migration reissue cols", migration.includes("re_released_qty")],
  ["FE productIds String", page.includes("productIds.map(String)")],
  ["FE sameId products", page.includes("sameId(id, p.id)")],
  ["StepContent asId user", step.includes("asId(currentUser?.id)")],
  ["mapper sameId export", mapper.includes("export { asId, sameId")],
  ["request api re fields", requestApi.includes("reReleasedQty")],
  ["multipart FormData upload", requestApi.includes("new FormData()")],
];

const failedContracts = contracts.filter(([, ok]) => !ok);
if (failedContracts.length) {
  console.error("CONTRACT FAIL", failedContracts.map(([n]) => n));
  process.exit(1);
}
console.log(`Source contract smoke OK (${contracts.length} checks)`);
console.log("Manual UI checklist still recommended: list pills, create+image, QA→…→receiving, issue→reissue refresh, purchaser UUID scope.");
