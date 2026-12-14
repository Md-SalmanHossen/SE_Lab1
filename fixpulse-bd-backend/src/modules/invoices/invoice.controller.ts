// src/modules/invoices/invoice.controller.ts
import type { Request, Response } from "express";
import { sendResponse } from "../../utils/sendResponse.js";
import * as invoiceService from "./invoice.service.js";

export async function listInvoices(req: Request, res: Response) {
  const { invoices, meta } = await invoiceService.listInvoices(req.user!, res.locals.query);
  sendResponse(res, { message: "Invoices fetched", data: invoices, meta });
}

export async function getInvoice(req: Request, res: Response) {
  const invoice = await invoiceService.getInvoice(req.user!, res.locals.params.id);
  sendResponse(res, { message: "Invoice fetched", data: invoice });
}

export async function recordPayment(req: Request, res: Response) {
  const invoice = await invoiceService.recordPayment(req.user!, res.locals.params.id, res.locals.body);
  sendResponse(res, { message: "Payment recorded", data: invoice });
}
