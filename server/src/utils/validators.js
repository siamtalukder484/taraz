// Zod pieces shared by module validation files. Forms sent as multipart/form-data
// arrive as strings, so these also accept "true", "12.5" and "a, b, c".
const { z } = require("zod");
const mongoose = require("mongoose");

const objectId = (label = "id") =>
  z.string().trim().refine((v) => mongoose.isValidObjectId(v), `Invalid ${label}`);

// "" means "clear this field" on update, so it becomes null.
const optionalObjectId = (label) =>
  z.preprocess((v) => (v === "" || v === "null" ? null : v), objectId(label).nullable());

const boolean = z.preprocess((v) => (v === "true" ? true : v === "false" ? false : v), z.boolean());

const stringList = (itemSchema = z.string().trim().min(1).max(40)) =>
  z.preprocess((v) => {
    const list = Array.isArray(v) ? v : typeof v === "string" ? v.split(",") : v;
    return Array.isArray(list) ? [...new Set(list.map((s) => String(s).trim()).filter(Boolean))] : list;
  }, z.array(itemSchema).max(30));

const status = z.enum(["active", "inactive", "all"]).default("active");

const page = z.coerce.number().int().min(1).default(1);
const limit = z.coerce.number().int().min(1).max(100).default(20);
const search = z.string().trim().max(100).default("");

module.exports = { objectId, optionalObjectId, boolean, stringList, status, page, limit, search };
