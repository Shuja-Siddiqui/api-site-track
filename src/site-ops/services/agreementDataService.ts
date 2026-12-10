import fs from "fs";
import path from "path";
import { and, desc, eq } from "drizzle-orm";
import type { Request, Response } from "express";
import { db } from "../../db";
import { agreementData } from "../../shared/site-ops-schema";
import { hasAnySiteOpsRole, isSiteOpsAdmin } from "../middleware";
import { sendSiteOpsResponse } from "../response";
import { siteExists } from "../utils";

const UPLOADS_DIR = "uploads";
const MAX_AGREEMENT_FILE_BYTES = 20 * 1024 * 1024;

/** Local disk under project; on Vercel use /tmp (only writable path). */
const UPLOADS_ROOT =
  process.env.VERCEL === "1"
    ? path.join("/tmp", UPLOADS_DIR, "agreements")
    : path.join(process.cwd(), UPLOADS_DIR, "agreements");

const ensureUploadsRoot = () => {
  fs.mkdirSync(UPLOADS_ROOT, { recursive: true });
};

const sanitizeFileName = (name: string) =>
  String(name || "file")
    .replace(/[^\w.\-]+/g, "_")
    .slice(0, 180);

const normalizeAgreementFile = (value: any) => ({
  fileName: String(value?.fileName || "").trim(),
  mimeType: String(value?.mimeType || "application/octet-stream").trim(),
  category: String(value?.category || "agreement").trim().toLowerCase() || "agreement",
  data: String(value?.data || "").trim(),
  size: Number(value?.size) || 0,
  filePath: String(value?.filePath || "").trim(),
  siteId: Number(value?.siteId) || null,
});

const isPdfFile = (file: any) => {
  const mime = String(file?.mimeType || "").toLowerCase();
  const name = String(file?.fileName || "").toLowerCase();
  return mime === "application/pdf" || name.endsWith(".pdf");
};

const canDeleteAgreement = (role: string | undefined) =>
  isSiteOpsAdmin(role) || hasAnySiteOpsRole(role, ["qa"]);

const toResponseFile = (req: Request, row: any, includeData = false) => {
  const normalized = normalizeAgreementFile(row?.data);
  const hasInlineData = Boolean(normalized.data);
  const origin = `${req.protocol}://${req.get("host")}`;
  const diskUrl = normalized.filePath
    ? `${origin}/${UPLOADS_DIR}/agreements/${normalized.filePath.replace(/^\/+/, "")}`
    : "";
  const fileUrl =
    diskUrl || (hasInlineData ? `${origin}/api/v1/agreementData/file/${row.id}` : "");
  const payload: any = {
    id: row.id,
    fileName: normalized.fileName,
    mimeType: normalized.mimeType,
    category: normalized.category,
    size: normalized.size,
    siteId: normalized.siteId || row.siteId || null,
    filePath: normalized.filePath || "",
    fileUrl,
    hasData: hasInlineData || Boolean(normalized.filePath),
  };
  if (includeData) payload.data = normalized.data;
  return payload;
};

const persistIncomingFile = async (siteId: number, file: any) => {
  const isPdf = isPdfFile(file);
  let filePath = "";
  let dataForDb = file.data || "";

  if (isPdf) {
    const buffer = Buffer.from(String(file.data || ""), "base64");
    if (!buffer.length) throw new Error(`PDF "${file.fileName}" has no content`);
    const cat =
      String(file.category || "agreement").toLowerCase() === "design" ? "design" : "agreement";
    const subDir = path.join(String(siteId), cat);
    fs.mkdirSync(path.join(UPLOADS_ROOT, subDir), { recursive: true });
    const tempName = `tmp-${Date.now()}-${sanitizeFileName(file.fileName || "document.pdf")}`;
    const tempAbs = path.join(UPLOADS_ROOT, subDir, tempName);
    fs.writeFileSync(tempAbs, buffer);

    const [row] = await db
      .insert(agreementData)
      .values({
        siteId,
        data: {
          fileName: file.fileName,
          mimeType: file.mimeType,
          category: file.category,
          size: file.size,
          siteId,
          data: "",
          filePath: "",
        },
      })
      .returning();

    const finalName = `${row.id}-${sanitizeFileName(file.fileName || "document.pdf")}`;
    const finalAbs = path.join(UPLOADS_ROOT, subDir, finalName);
    fs.renameSync(tempAbs, finalAbs);
    filePath = path.posix.join(subDir.replace(/\\/g, "/"), finalName);
    const payload = {
      fileName: file.fileName,
      mimeType: file.mimeType,
      category: file.category,
      size: file.size,
      siteId,
      data: "",
      filePath,
    };
    const [updated] = await db
      .update(agreementData)
      .set({ data: payload, updatedAt: new Date() })
      .where(eq(agreementData.id, row.id))
      .returning();
    return updated;
  }

  const payload = {
    fileName: file.fileName,
    mimeType: file.mimeType,
    category: file.category,
    size: file.size,
    siteId,
    data: dataForDb,
    filePath,
  };
  const [row] = await db.insert(agreementData).values({ siteId, data: payload }).returning();
  return row;
};

const removeStoredFile = (rowId: number, file: any, siteId: number) => {
  try {
    if (file?.filePath) {
      const abs = path.join(UPLOADS_ROOT, String(file.filePath).replace(/^\/+/, ""));
      if (fs.existsSync(abs)) fs.unlinkSync(abs);
      return;
    }
    if (!isPdfFile(file) || !rowId) return;
    const cat =
      String(file?.category || "").toLowerCase() === "design" ? "design" : "agreement";
    const dir = path.join(UPLOADS_ROOT, String(siteId || file?.siteId || ""), cat);
    if (!fs.existsSync(dir)) return;
    for (const name of fs.readdirSync(dir)) {
      if (name.startsWith(`${rowId}-`)) fs.unlinkSync(path.join(dir, name));
    }
  } catch (err: any) {
    console.error("Failed to delete agreement file:", err?.message || err);
  }
};

const normalizeAgreementList = (payload: any) => {
  const source = Array.isArray(payload)
    ? payload
    : payload && typeof payload === "object" && Array.isArray(payload.agreements)
      ? payload.agreements
      : payload
        ? [payload]
        : [];
  return source
    .map((item: any) => normalizeAgreementFile(item))
    .filter((item: any) => item.fileName && item.data);
};

export const agreementDataService = {
  createOrUpdate: async (req: Request, res: Response) => {
    try {
      if (String(req.siteOpsUser?.role || "") === "qa") {
        return sendSiteOpsResponse(req, res, {
          status: 403,
          message: "QA users can only view agreement data",
        });
      }
      const siteId = Number(req.body?.siteId);
      const agreement = req.body?.agreement;
      const agreements = req.body?.agreements;
      if (!Number.isFinite(siteId) || siteId <= 0) {
        return sendSiteOpsResponse(req, res, {
          status: 400,
          message: "Valid siteId is required",
        });
      }
      if (!agreement && !Array.isArray(agreements)) {
        return sendSiteOpsResponse(req, res, {
          status: 400,
          message: "agreement or agreements payload is required",
        });
      }
      const incoming = normalizeAgreementList(Array.isArray(agreements) ? agreements : agreement);
      if (!incoming.length) {
        return sendSiteOpsResponse(req, res, {
          status: 400,
          message: "Valid agreement files are required",
        });
      }
      const oversized = incoming.find((f: any) => Number(f.size) > MAX_AGREEMENT_FILE_BYTES);
      if (oversized) {
        return sendSiteOpsResponse(req, res, {
          status: 400,
          message: `"${oversized.fileName}" exceeds 20MB. Please upload a smaller file.`,
        });
      }
      if (!(await siteExists(siteId))) {
        return sendSiteOpsResponse(req, res, { status: 404, message: "Site not found" });
      }

      const existingRows = await db
        .select()
        .from(agreementData)
        .where(eq(agreementData.siteId, siteId));
      const existingSignatures = new Set(
        existingRows
          .map((row) => normalizeAgreementFile(row?.data))
          .filter((item) => item.fileName)
          .map((item) =>
            item.filePath
              ? `${item.fileName}::${item.size}::${item.filePath}`
              : `${item.fileName}::${item.size}::${String(item.data || "").slice(0, 64)}`,
          ),
      );
      for (const file of incoming) {
        const signature = `${file.fileName}::${file.size}::${String(file.data || "").slice(0, 64)}`;
        if (existingSignatures.has(signature)) continue;
        existingSignatures.add(signature);
        await persistIncomingFile(siteId, file);
      }

      const saved = await db
        .select()
        .from(agreementData)
        .where(eq(agreementData.siteId, siteId))
        .orderBy(desc(agreementData.createdAt));

      return sendSiteOpsResponse(req, res, {
        status: 200,
        message: "Agreement data saved successfully",
        data: {
          siteId,
          agreements: saved.map((row) => toResponseFile(req, row)),
        },
      });
    } catch (error: any) {
      console.error("Agreement createOrUpdate failed:", error);
      return sendSiteOpsResponse(req, res, {
        status: 500,
        message: "Failed to save agreement data",
        error: error.message,
      });
    }
  },

  getBySiteId: async (req: Request, res: Response) => {
    try {
      const siteId = Number(req.params.id);
      if (!Number.isFinite(siteId) || siteId <= 0) {
        return sendSiteOpsResponse(req, res, {
          status: 400,
          message: "Valid siteId is required",
        });
      }
      const rows = await db
        .select()
        .from(agreementData)
        .where(eq(agreementData.siteId, siteId))
        .orderBy(desc(agreementData.createdAt));
      return sendSiteOpsResponse(req, res, {
        status: 200,
        message: "Agreement data fetched successfully",
        data: {
          siteId,
          agreements: rows.map((row) => toResponseFile(req, row)),
        },
      });
    } catch (error: any) {
      return sendSiteOpsResponse(req, res, {
        status: 500,
        message: "Failed to fetch agreement data",
        error: error.message,
      });
    }
  },

  getFileById: async (req: Request, res: Response) => {
    try {
      const fileId = Number(req.params.fileId);
      if (!Number.isFinite(fileId) || fileId <= 0) {
        return sendSiteOpsResponse(req, res, { status: 400, message: "Invalid file id" });
      }
      const [row] = await db
        .select()
        .from(agreementData)
        .where(eq(agreementData.id, fileId))
        .limit(1);
      if (!row) {
        return sendSiteOpsResponse(req, res, {
          status: 404,
          message: "Agreement file not found",
        });
      }
      const file = normalizeAgreementFile(row.data);
      const mimeType = file.mimeType || "application/octet-stream";
      const safeName = String(file.fileName || "agreement-file").replace(/"/g, "");
      if (file.filePath) {
        const absolutePath = path.join(UPLOADS_ROOT, file.filePath.replace(/^\/+/, ""));
        if (!fs.existsSync(absolutePath)) {
          return sendSiteOpsResponse(req, res, {
            status: 404,
            message: "File missing on disk",
          });
        }
        res.setHeader("Content-Type", mimeType);
        res.setHeader("Content-Disposition", `inline; filename="${safeName}"`);
        return res.sendFile(absolutePath);
      }
      if (!file.data) {
        return sendSiteOpsResponse(req, res, {
          status: 404,
          message: "File content not found",
        });
      }
      const buffer = Buffer.from(file.data, "base64");
      res.setHeader("Content-Type", mimeType);
      res.setHeader("Content-Length", buffer.length);
      res.setHeader("Content-Disposition", `inline; filename="${safeName}"`);
      return res.send(buffer);
    } catch (error: any) {
      return sendSiteOpsResponse(req, res, {
        status: 500,
        message: "Failed to retrieve agreement file",
        error: error.message,
      });
    }
  },

  deleteBySiteId: async (req: Request, res: Response) => {
    try {
      if (!canDeleteAgreement(req.siteOpsUser?.role)) {
        return sendSiteOpsResponse(req, res, {
          status: 403,
          message: "You are not allowed to delete agreement data",
        });
      }
      const siteId = Number(req.params.id);
      if (!Number.isFinite(siteId) || siteId <= 0) {
        return sendSiteOpsResponse(req, res, {
          status: 400,
          message: "Valid siteId is required",
        });
      }
      const existingRows = await db
        .select()
        .from(agreementData)
        .where(eq(agreementData.siteId, siteId));
      await db.delete(agreementData).where(eq(agreementData.siteId, siteId));
      for (const row of existingRows) {
        removeStoredFile(row.id, normalizeAgreementFile(row.data), siteId);
      }
      return sendSiteOpsResponse(req, res, {
        status: 200,
        message: "Agreement data deleted successfully",
      });
    } catch (error: any) {
      return sendSiteOpsResponse(req, res, {
        status: 500,
        message: "Failed to delete agreement data",
        error: error.message,
      });
    }
  },

  deleteFileBySiteId: async (req: Request, res: Response) => {
    try {
      if (!canDeleteAgreement(req.siteOpsUser?.role)) {
        return sendSiteOpsResponse(req, res, {
          status: 403,
          message: "You are not allowed to delete agreement data",
        });
      }
      const siteId = Number(req.params.id);
      const fileId = Number(req.body?.fileId);
      const fileName = String(req.body?.fileName || "").trim();
      if (!Number.isFinite(siteId) || siteId <= 0) {
        return sendSiteOpsResponse(req, res, {
          status: 400,
          message: "Valid siteId is required",
        });
      }
      if ((!Number.isFinite(fileId) || fileId <= 0) && !fileName) {
        return sendSiteOpsResponse(req, res, {
          status: 400,
          message: "fileId or fileName is required",
        });
      }
      let deletedRow: any = null;
      if (Number.isFinite(fileId) && fileId > 0) {
        const [row] = await db
          .select()
          .from(agreementData)
          .where(and(eq(agreementData.id, fileId), eq(agreementData.siteId, siteId)))
          .limit(1);
        if (row) {
          deletedRow = row;
          await db
            .delete(agreementData)
            .where(and(eq(agreementData.id, fileId), eq(agreementData.siteId, siteId)));
        }
      } else {
        const rows = await db
          .select()
          .from(agreementData)
          .where(eq(agreementData.siteId, siteId));
        for (const row of rows) {
          const normalized = normalizeAgreementFile(row.data);
          if (normalized.fileName === fileName) {
            deletedRow = row;
            await db.delete(agreementData).where(eq(agreementData.id, row.id));
            break;
          }
        }
      }
      if (deletedRow) {
        removeStoredFile(deletedRow.id, normalizeAgreementFile(deletedRow.data), siteId);
      }
      return sendSiteOpsResponse(req, res, {
        status: 200,
        message: "Agreement file deleted successfully",
      });
    } catch (error: any) {
      return sendSiteOpsResponse(req, res, {
        status: 500,
        message: "Failed to delete agreement file",
        error: error.message,
      });
    }
  },
};
